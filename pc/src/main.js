const { app, BrowserWindow, dialog, ipcMain, Menu, shell, powerSaveBlocker, session, protocol, net } = require("electron");
const { pathToFileURL } = require("url");
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const AUDIO_EXTENSIONS = new Set([".mp3", ".m4a", ".aac", ".wav", ".flac", ".ogg", ".opus", ".webm", ".wma", ".aiff", ".aif"]);
const MIME_TYPES = {
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".wav": "audio/wav",
  ".flac": "audio/flac",
  ".ogg": "audio/ogg",
  ".opus": "audio/ogg",
  ".webm": "audio/webm",
  ".wma": "audio/x-ms-wma",
  ".aiff": "audio/aiff",
  ".aif": "audio/aiff"
};

protocol.registerSchemesAsPrivileged([
  { scheme: "vdjfile", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }
]);
let mainWindow = null;
let server = null;
let serverPort = 0;
let powerBlockerId = null;
const accessToken = crypto.randomBytes(24).toString("hex");
const allowedFiles = new Set();

function isAudioFile(filePath) {
  return AUDIO_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

function trackFromPath(filePath) {
  const base = path.basename(filePath, path.extname(filePath));
  return {
    title: base.replace(/[_-]+/g, " ").trim() || base,
    artist: path.basename(path.dirname(filePath)) || "Archivo local",
    source: "Biblioteca PC",
    desktopPath: filePath
  };
}

function registerFiles(filePaths) {
  const tracks = [];
  for (const filePath of filePaths || []) {
    if (typeof filePath !== "string" || !isAudioFile(filePath)) continue;
    try {
      const stat = fs.statSync(filePath);
      if (!stat.isFile()) continue;
      const resolved = path.resolve(filePath);
      allowedFiles.add(resolved);
      tracks.push(trackFromPath(resolved));
    } catch {
      // Ignore missing files from an old library.
    }
  }
  return tracks;
}

async function scanFolder(folder, limit = 1000) {
  const found = [];
  const stack = [folder];
  while (stack.length && found.length < limit) {
    const current = stack.pop();
    let entries = [];
    try {
      entries = await fs.promises.readdir(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (found.length >= limit) break;
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith(".")) stack.push(fullPath);
      } else if (entry.isFile() && isAudioFile(fullPath)) {
        found.push(fullPath);
      }
    }
  }
  return registerFiles(found.sort((a, b) => a.localeCompare(b, "es")));
}

function sendJson(res, status, value) {
  const body = Buffer.from(JSON.stringify(value));
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": body.length,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(body);
}

function serveLocalFile(req, res, url) {
  if (url.searchParams.get("token") !== accessToken) {
    sendJson(res, 403, { error: "Token no válido" });
    return;
  }
  const requested = url.searchParams.get("path") || "";
  const resolved = path.resolve(requested);
  if (!allowedFiles.has(resolved) || !isAudioFile(resolved)) {
    sendJson(res, 404, { error: "Archivo no registrado en la biblioteca" });
    return;
  }

  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    sendJson(res, 404, { error: "Archivo no encontrado" });
    return;
  }
  if (!stat.isFile()) {
    sendJson(res, 404, { error: "No es un archivo" });
    return;
  }

  const mime = MIME_TYPES[path.extname(resolved).toLowerCase()] || "application/octet-stream";
  const range = req.headers.range;
  const headers = {
    "Content-Type": mime,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    let start = match[1] === "" ? Math.max(0, stat.size - Number(match[2] || 0)) : Number(match[1]);
    let end = match[2] === "" || match[1] === "" ? stat.size - 1 : Number(match[2]);
    start = Math.max(0, Math.min(start, stat.size - 1));
    end = Math.max(start, Math.min(end, stat.size - 1));
    headers["Content-Range"] = `bytes ${start}-${end}/${stat.size}`;
    headers["Content-Length"] = end - start + 1;
    res.writeHead(206, headers);
    if (req.method !== "HEAD") fs.createReadStream(resolved, { start, end }).pipe(res);
    else res.end();
    return;
  }

  headers["Content-Length"] = stat.size;
  res.writeHead(200, headers);
  if (req.method !== "HEAD") fs.createReadStream(resolved).pipe(res);
  else res.end();
}

function startLocalServer() {
  return new Promise((resolve, reject) => {
    const rendererPath = path.join(__dirname, "renderer", "index.html");
    server = http.createServer((req, res) => {
      try {
        const host = req.headers.host || "";
        if (!host.startsWith("127.0.0.1:")) {
          sendJson(res, 403, { error: "Host no permitido" });
          return;
        }
        const url = new URL(req.url || "/", `http://${host}`);
        if (url.pathname === "/" || url.pathname === "/index.html") {
          const html = fs.readFileSync(rendererPath);
          res.writeHead(200, {
            "Content-Type": "text/html; charset=utf-8",
            "Content-Length": html.length,
            "Cache-Control": "no-store",
            "Referrer-Policy": "strict-origin-when-cross-origin",
            "X-Content-Type-Options": "nosniff"
          });
          res.end(req.method === "HEAD" ? undefined : html);
          return;
        }
        if (url.pathname === "/local-file") {
          serveLocalFile(req, res, url);
          return;
        }
        if (url.pathname === "/health") {
          sendJson(res, 200, { ok: true, app: "Virtual DJ Pocoyito Pro", version: app.getVersion() });
          return;
        }
        sendJson(res, 404, { error: "No encontrado" });
      } catch (error) {
        sendJson(res, 500, { error: error.message || "Error interno" });
      }
    });
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      serverPort = server.address().port;
      resolve(serverPort);
    });
  });
}

function fileUrl(filePath) {
  const resolved = path.resolve(String(filePath || ""));
  if (!allowedFiles.has(resolved)) registerFiles([resolved]);
  if (!allowedFiles.has(resolved)) throw new Error("Ese archivo no está en la biblioteca PC");
  return `vdjfile://local/${accessToken}/${encodeURIComponent(resolved)}`;
}

function buildMenu() {
  const template = [
    {
      label: "Archivo",
      submenu: [
        {
          label: "Abrir archivos de música…",
          accelerator: "CmdOrCtrl+O",
          click: () => mainWindow?.webContents.send("desktop:open-files")
        },
        {
          label: "Abrir carpeta / biblioteca…",
          accelerator: "CmdOrCtrl+Shift+O",
          click: () => mainWindow?.webContents.send("desktop:open-folder")
        },
        { type: "separator" },
        { role: "quit", label: "Salir" }
      ]
    },
    {
      label: "Ver",
      submenu: [
        { role: "reload", label: "Recargar" },
        { role: "togglefullscreen", label: "Pantalla completa" },
        { type: "separator" },
        { role: "resetZoom", label: "Zoom normal" },
        { role: "zoomIn", label: "Acercar" },
        { role: "zoomOut", label: "Alejar" }
      ]
    },
    {
      label: "Ayuda",
      submenu: [
        {
          label: "Página web sin puente",
          click: () => shell.openExternal("https://djchamba.github.io/DJVIRTUALPOCOYON/")
        },
        {
          label: "Repositorio en GitHub",
          click: () => shell.openExternal("https://github.com/DJCHAMBA/DJVIRTUALPOCOYON")
        },
        {
          label: "Acerca de Virtual DJ Pocoyito Pro",
          click: async () => {
            await dialog.showMessageBox(mainWindow, {
              type: "info",
              title: "Virtual DJ Pocoyito Pro",
              message: `Virtual DJ Pocoyito Pro ${app.getVersion()}`,
              detail: "Cabina DJ para PC con biblioteca local, YouTube oficial sin puente, EQ, FX, sampler, MIDI, AutoDJ y grabación local."
            });
          }
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function createWindow() {
  await startLocalServer();
  try {
    protocol.handle("vdjfile", async (request) => {
      const url = new URL(request.url);
      const parts = url.pathname.split("/").filter(Boolean);
      const token = parts.shift();
      const filePath = decodeURIComponent(parts.join("/"));
      const resolved = path.resolve(filePath);
      if (token !== accessToken || !allowedFiles.has(resolved) || !isAudioFile(resolved)) {
        return new Response("No permitido", { status: 403 });
      }
      const response = await net.fetch(pathToFileURL(resolved).toString());
      const headers = new Headers(response.headers);
      headers.set("Access-Control-Allow-Origin", "*");
      headers.set("Content-Type", MIME_TYPES[path.extname(resolved).toLowerCase()] || "application/octet-stream");
      return new Response(response.body, { status: response.status, headers });
    });
  } catch {}

  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(["midi", "midiSysex", "media", "fullscreen"].includes(permission));
  });
  session.defaultSession.on("will-download", (_event, item) => {
    const downloadDir = path.join(app.getPath("music"), "Virtual DJ Pocoyito");
    try { fs.mkdirSync(downloadDir, { recursive: true }); } catch {}
    item.setSaveDialogOptions({
      title: "Guardar mezcla",
      defaultPath: path.join(downloadDir, item.getFilename()),
      filters: [{ name: "Audio WebM", extensions: ["webm"] }, { name: "Todos los archivos", extensions: ["*"] }]
    });
  });

  mainWindow = new BrowserWindow({
    width: 1600,
    height: 950,
    minWidth: 1100,
    minHeight: 720,
    show: false,
    backgroundColor: "#07080f",
    title: "Virtual DJ Pocoyito Pro",
    autoHideMenuBar: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
      autoplayPolicy: "no-user-gesture-required"
    }
  });

  mainWindow.once("ready-to-show", async () => {
    mainWindow.show();
    if (process.env.VDJ_SMOKE_TEST === "1") {
      try {
        const result = await mainWindow.webContents.executeJavaScript(`(async () => {
          const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
          const before = {
            title: document.title,
            desktop: document.body.classList.contains("desktop"),
            decks: document.querySelectorAll(".deck").length,
            hasLibraryButtons: !!document.querySelector("#desktopOpenFolder"),
            hasMidi: !!document.querySelector("#midiConnect"),
            status: document.querySelector("#ytStatus")?.textContent || ""
          };
          document.querySelector('[data-tab="files"]').click();
          document.querySelector("#demoHouse").click();
          await wait(1800);
          before.demoTitle = document.querySelector('#deck0 [data-r="title"]')?.textContent || "";
          before.demoBpm = document.querySelector('#deck0 [data-r="bpm"]')?.value || "";
          before.demoState = document.querySelector('#deck0 [data-r="state"]')?.textContent || "";
          if (window.__vdjSelfTest) before.selfTest = await window.__vdjSelfTest();
          const searchStart = performance.now();
          document.querySelector("#q").value = "daft punk one more time";
          if (typeof doSearch === "function") await doSearch();
          before.searchMs = Math.round(performance.now() - searchStart);
          before.searchResults = document.querySelectorAll("#results .track").length;
          before.searchStatus = document.querySelector("#ytStatus")?.textContent || "";
          before.origin = location.origin;
          const firstDeckBtn = document.querySelector("#results .track button");
          if (firstDeckBtn) {
            firstDeckBtn.click();
            await wait(25000);
            before.ytTitle = document.querySelector('#deck0 [data-r="title"]')?.textContent || "";
            before.ytState = document.querySelector('#deck0 [data-r="state"]')?.textContent || "";
            before.ytTime1 = document.querySelector('#deck0 [data-r="time"]')?.textContent || "";
            await wait(4000);
            before.ytTime2 = document.querySelector('#deck0 [data-r="time"]')?.textContent || "";
          }
          return before;
        })()`);
        console.log("VDJ_SMOKE_RESULT " + JSON.stringify(result));
        if (process.env.VDJ_SMOKE_SCREENSHOT) {
          const image = await mainWindow.capturePage();
          fs.writeFileSync(process.env.VDJ_SMOKE_SCREENSHOT, image.toPNG());
        }
      } catch (error) {
        console.error("VDJ_SMOKE_ERROR " + (error.message || error));
        process.exitCode = 1;
      } finally {
        app.quit();
      }
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    const allowed = `http://127.0.0.1:${serverPort}/`;
    if (!url.startsWith(allowed) && !url.startsWith("https://djchamba.github.io/DJVIRTUALPOCOYON/")) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  buildMenu();
  const localUrl = `http://127.0.0.1:${serverPort}/`;
  if (process.env.VDJ_FORCE_LOCAL === "1") {
    await mainWindow.loadURL(localUrl);
  } else {
    try {
      await mainWindow.loadURL(`https://djchamba.github.io/DJVIRTUALPOCOYON/?app=${encodeURIComponent(app.getVersion())}`);
    } catch {
      await mainWindow.loadURL(localUrl);
    }
  }
}

ipcMain.handle("desktop:open-files", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Abrir archivos de música",
    properties: ["openFile", "multiSelections"],
    filters: [
      { name: "Audio", extensions: [...AUDIO_EXTENSIONS].map((ext) => ext.slice(1)) },
      { name: "Todos los archivos", extensions: ["*"] }
    ]
  });
  return result.canceled ? [] : registerFiles(result.filePaths);
});

ipcMain.handle("desktop:open-folder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Abrir carpeta de música",
    properties: ["openDirectory"]
  });
  if (result.canceled || !result.filePaths[0]) return [];
  return scanFolder(result.filePaths[0], 1000);
});

ipcMain.handle("desktop:register-library", async (_event, filePaths) => {
  registerFiles(Array.isArray(filePaths) ? filePaths.slice(0, 1000) : []);
  return true;
});

ipcMain.handle("desktop:file-url", async (_event, filePath) => fileUrl(filePath));
ipcMain.handle("desktop:version", async () => app.getVersion());

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    powerBlockerId = powerSaveBlocker.start("prevent-app-suspension");
    await createWindow();
    app.on("activate", async () => {
      if (BrowserWindow.getAllWindows().length === 0) await createWindow();
    });
  }).catch((error) => {
    dialog.showErrorBox("Virtual DJ Pocoyito Pro", `No se pudo iniciar la app:\n${error.message || error}`);
    app.quit();
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });

  app.on("before-quit", () => {
    if (powerBlockerId !== null && powerSaveBlocker.isStarted(powerBlockerId)) {
      powerSaveBlocker.stop(powerBlockerId);
    }
    if (server) server.close();
  });
}
