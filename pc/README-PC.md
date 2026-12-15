# Virtual DJ Pocoyito Pro 1.3.3 — PC

Versión instalable para Windows 10/11 de 64 bits.

## Instalación

1. Ejecuta `Virtual-DJ-Pocoyito-Pro-Setup-1.3.3.exe`.
2. Elige la carpeta de instalación si quieres cambiarla.
3. Al terminar se crean accesos directos en el Escritorio y en el menú Inicio.
4. Abre **Virtual DJ Pocoyito Pro**.

Como el instalador todavía no tiene firma digital comercial, Windows SmartScreen puede mostrar “Windows protegió tu PC”. Si el archivo te lo entregó Pocoyito y quieres instalarlo, pulsa **Más información → Ejecutar de todas formas**.

## Funciones profesionales

- 2 decks con jog/scratch, waveforms, BPM estimado/TAP/SYNC, keylock y tempo.
- Mezcladora con trim, EQ de 3 bandas con kill, filtro, canales, crossfader con curvas y master.
- Limitador master anti-clip y motor de audio de baja latencia.
- 8 hot cues por deck, loops por beats y beat jump.
- FX Echo, Reverb y Flanger con wet/dry.
- Sampler de 8 pads, con carga de archivos propios por pad.
- AutoDJ, cola, biblioteca guardada e historial.
- Biblioteca PC persistente: abre archivos o una carpeta completa de música y la app la recuerda al cerrar.
- Controlador MIDI por USB con aprendizaje de controles: play, cue, sync, crossfader, canales, master, tempo, filtros y EQ.
- Grabación local de la mezcla en `.webm`, con diálogo para elegir dónde guardarla.
- Pantalla completa, menú de aplicación, accesos directos y bloqueo de suspensión mientras la app está abierta.
- Dibujo optimizado de waveforms y VU para mantener la cabina fluida.

## YouTube / YouTube Music sin puente

No necesitas Python, yt-dlp ni encender un puente. La app busca canciones y reproduce YouTube/YT Music con el reproductor oficial dentro de cada deck. También acepta enlaces y playlists.

YouTube no entrega su audio a la app. Por eso, en temas de YouTube funcionan play/pausa, cue, hot cues, loops, beat jump, tempo por pasos, volumen, crossfader, master, trim, sampler encima y AutoDJ; pero no EQ, filtro, FX, waveform real, scratch fino ni grabación de ese audio.

Con archivos de tu biblioteca PC sí funcionan todas las funciones pro: EQ, filtro, FX, waveform, scratch y grabación.

Algunos videos pueden bloquear la reproducción incrustada o mostrar anuncios según YouTube.

## Uso rápido

1. En **Archivos locales**, pulsa **Abrir carpeta / biblioteca** y elige tu carpeta de música.
2. Carga una rola en Deck A y otra en Deck B.
3. Pulsa PLAY y mezcla con EQ, filtro y crossfader.
4. Para YouTube, busca en la pestaña **YouTube / YT Music sin puente** o pega un enlace.
5. Para MIDI, ve a **Ayuda y atajos**, conecta el controlador USB y usa **Aprender control**.

## Privacidad

Tus archivos locales no se suben a ningún servidor. La búsqueda sin clave usa proveedores públicos de metadatos solo para encontrar el ID del video; la reproducción la hace el reproductor oficial de YouTube.

## Novedades 1.3.3

- Si YouTube bloquea una versión incrustada, la app busca y prueba otra versión de la misma canción automáticamente hasta encontrar una que sí suene.
- Nueva cabina Two Decks profesional: waveforms arriba, Deck A azul, Deck B rojo, jogs grandes, pads de colores, mezcladora central y biblioteca en lista.

## Novedades 1.3.3

- El video de YouTube ya no sale arriba: queda un mini reproductor abajo del deck y las waveforms arriba ya no traen texto de YouTube.
- Master Tempo y rango de tempo hasta 200, pitch bend, key shift y detección de tonalidad/Camelot en archivos locales.
- Slip, Vinyl/CD jog, Quantize, Beatlock, Clone deck, Brake, Echo Out, editor de beatgrid/BPM.
- Pads Hot Cue, Loop Roll, Slicer y Stems EQ; FX Noise, Distorsión, Phaser y Beatgrid.
- Sandbox en silencio, visualización a pantalla completa, playlists, karaoke/peticiones, búsqueda en biblioteca y tipos de Automix.

## Novedades 1.3.3

- Master Tempo corregido y probado automáticamente (19/19): ON conserva tono, OFF lo cambia con la velocidad en archivos locales.
- Búsqueda mucho más rápida: proveedores en paralelo, caché de servidores y resultados, búsqueda al escribir y tiempo mostrado.
- Desbloqueo de canciones más rápido: alternativas buscadas en paralelo y prueba de 3.5 s por versión.
- Micrófono en vivo, Balance, Booth, limitador ajustable, EQ Mode, Color FX, lista inteligente compatible y botón Probar funciones.

## Novedades 1.3.3

- One More Time oficial bloqueada ya no se carga: memoria de videos bloqueados, vigilante de arranque y botón Buscar versión que sí suene.

## Novedades 1.3.3

- La app carga la cabina con origen web real (djchamba.github.io) dentro de Electron, porque YouTube bloqueaba alternativas con origen local 127.0.0.1. Sin internet usa la copia local. Biblioteca PC por protocolo interno vdjfile.

## Novedades 1.3.3

- KEY real en archivos locales/demos: cambia el tono en semitonos sin cambiar el tempo (pitch shifter propio). Master Tempo ON/OFF verificado. En YouTube, KEY avisa que no se puede porque YouTube no entrega el audio; el tempo sí cambia velocidad conservando tono.
