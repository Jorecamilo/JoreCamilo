# URLs permanentes de El pecado original

Implementación local del 11 de diciembre de 2026. Sin publicación, commit ni push.

Primera URL: `https://jorecamilo.com/pecado-original/la-madravilla`.
Prueba local: `http://127.0.0.1:8790/pecado-original/la-madravilla` mientras Wrangler esté activo.

## Funcionamiento

- `_redirects` sirve la página existente del álbum con una reescritura 200. El destino es `/pecado-original`, sin extensión, para evitar que la normalización HTML de Cloudflare quite la URL de la canción. La variante con barra final redirige 301 al enlace permanente.
- `<base href="/">` permite que los recursos existentes con rutas relativas se resuelvan desde la raíz también al entrar por la URL anidada.
- `album-partes.js` contiene los quince puestos y sus campos `id`, `number`, `title`, `part`, `slug` y `sources`. Solo Madravilla tiene datos y fuentes reales en el catálogo actual. No se inventaron títulos ni direcciones para los otros catorce puestos.
- La URL resuelve el ID de la canción, abre CLARIDAD, selecciona el audio y muestra el reproductor actual, sin autoplay sonoro. Se conservan el FLAC y MP3 del dominio de audio original; no se copian archivos.
- Los títulos del índice son enlaces reales: permiten copiar dirección, abrir otra pestaña o compartir desde el navegador. El clic normal actualiza la URL y conserva el mismo reproductor. Atrás/Adelante restaura la vista correspondiente.
- Anterior/siguiente siguen utilizando la lista de fuentes disponibles y notifican el cambio de canción a la página para actualizar su URL. Con una sola canción configurada permanecen deshabilitados, como corresponde.
- El título del documento y su canonical se actualizan para la canción. No se añadieron tarjetas sociales ni una segunda interfaz de reproducción.

## Incorporar las canciones restantes

1. Completar cada entrada del catálogo con título aprobado, ID estable, parte, slug permanente y URLs existentes MP3/FLAC. Mantener los slugs una vez compartidos; no derivarlos automáticamente del título editable.
2. Añadir en `public/_redirects`, antes de las reglas dinámicas, estas dos líneas por canción:

```text
/pecado-original/SLUG/ /pecado-original/SLUG 301
/pecado-original/SLUG /pecado-original 200
```

3. Ejecutar las pruebas y comprobar el audio real antes de publicar. Los puestos sin nombre/audio siguen sin activarse. No publicar rutas ficticias.

## Validación ejecutada

- `node --test tests/album-routes.test.mjs`: catálogo, slugs, quince puestos, rutas inválidas y correspondencia con reglas del alojamiento.
- `tests/check-album-routes.cjs` con Playwright y Edge, sobre Wrangler 4.173.1 local: entrada directa HTTP 200, URL conservada, CLARIDAD abierta, canción seleccionada, carga del **FLAC real HTTP 206**, reproducción/pausa, ausencia de autoplay, recarga, Atrás/Adelante, enlace del índice, barra final y vista de 390 px. Sin errores JavaScript.
- Ruta desconocida comprobada: HTTP 404.
- Revisión visual escritorio/móvil tras finalizar las transiciones existentes. `git diff --check` sin errores.

Para arrancar localmente: `npx wrangler dev --local --ip 127.0.0.1 --port 8790`. Playwright se utilizó desde el runtime del equipo, sin añadir dependencias al sitio. Wrangler genera `.wrangler/` como caché temporal de desarrollo; no es contenido de publicación.

Archivos de aplicación modificados: `public/album-partes.js`, `public/pecado-original.html`, `public/pecado-original.js`, `public/universo-audio.js`, `public/_redirects`. Se conserva la regla previa `/h/:id` del archivo `_redirects`, que ya existía localmente sin seguimiento en Git. Los otros trabajos locales pendientes no se incluyen ni alteran.

No se modificaron `radio-dev`, la portada, los archivos de audio ni `wrangler.jsonc`. No hay publicación automática; los cambios están preparados para revisión local.
