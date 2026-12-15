# Virtual DJ Pocoyito — Sin puente

Cabina DJ para navegador, en un solo `index.html`, pensada para GitHub Pages.

## Abrir

Cuando GitHub Pages esté activo, la página queda en:

https://djchamba.github.io/DJVIRTUALPOCOYON/

Si todavía no abre, en GitHub entra a **Settings → Pages**, elige **Deploy from a branch**, rama **main**, carpeta **/(root)** y guarda.

## Qué hace sin puente

- No necesita Python, yt-dlp ni encender nada en la PC.
- Busca canciones sin clave usando proveedores públicos de metadatos (Piped/Invidious) solo para encontrar el ID del video.
- Reproduce YouTube / YouTube Music con el reproductor oficial incrustado en Deck A y Deck B.
- También acepta enlaces de `youtube.com`, `music.youtube.com`, `youtu.be`, Shorts, Live y playlists.
- Cola AutoDJ, biblioteca guardada e historial de YouTube en el navegador.
- En YouTube funcionan play/pausa, cue, hot cues, loops, beat jump, tempo por pasos de YouTube, volumen por canal, crossfader, master, trim, sampler encima y AutoDJ.
- Archivos locales y demos tienen funciones pro completas: waveform, BPM estimado/TAP/SYNC, EQ de 3 bandas con kill, filtro, FX Echo/Reverb/Flanger, jog/scratch, hot cues, loops, beat jump, sampler, AutoDJ y grabación `.webm`.

## Límites reales de YouTube

YouTube no entrega el audio a la página. Por eso, en temas de YouTube no se puede aplicar EQ, filtro, FX, waveform real, scratch fino ni grabar ese audio desde el navegador. Esas funciones sí van completas con archivos locales.

Algunos videos pueden bloquear la reproducción incrustada o mostrar anuncios según YouTube. Si un resultado no deja reproducir, prueba otro resultado o pega otro enlace.

La búsqueda sin clave depende de proveedores públicos de metadatos; si fallan, la página sigue funcionando pegando enlaces. También puedes guardar tu propia clave de YouTube Data API en la sección de ayuda de la página; se guarda solo en tu navegador y conviene restringirla por dominio en Google Cloud.

## Uso rápido

1. Busca una canción o pega un enlace.
2. Carga el tema en Deck A o Deck B, o agrégalo a la cola.
3. Pulsa PLAY.
4. Para mezclar, carga el otro deck y usa el crossfader o **Mezclar ahora**.
5. Para EQ/FX/waveform/grabación completos, carga archivos locales en la pestaña **Archivos locales**.

## Privacidad

Los archivos locales no se suben a ningún servidor. La búsqueda sin clave envía tu texto de búsqueda al proveedor público que responda (Piped/Invidious). La reproducción de YouTube la hace el reproductor oficial de YouTube.
