import { createEyeRain } from './ojos-apilados.js';
import { createAlbumParts, albumSongs, songFromPath, songPath } from './album-partes.js';
import { createWhiteEye } from './ojo-blanco.js';
import { createSongVisual } from './cancion-visual.js';
import { createAudioTest } from './universo-audio.js';
const albumParts = createAlbumParts(document.getElementById('album-partes'));
const field = document.getElementById('pieza-campo');
const index = document.querySelector('.indice');
const video = document.getElementById('cojito-album');
const artist = document.getElementById('artista-vista');
const songVisual = createSongVisual(field, video);
const eye = createWhiteEye(document.getElementById('ojo-blanco'));
const player = createAudioTest(field, {
  tracks: albumSongs.filter(song => song.sources),
  onTrackChange: song => showView(song.id, { navigate: true }),
  miniContainer: document.querySelector('.album-footer')
});
const rainField = document.getElementById('ojos-apilados');
document.body.appendChild(rainField);
const rain = createEyeRain(rainField);
let selected = 'album';
function size() {
  field.style.left = matchMedia('(max-width: 760px)').matches ? '0px' : `${index.getBoundingClientRect().right}px`;
}
const observer = new ResizeObserver(size); observer.observe(index);
window.addEventListener('resize', size); size();
function showView(view, { navigate = false } = {}) {
  const song = albumSongs.find(song => song.id === view && song.sources);
  selected = view;
  const path = song ? songPath(song) : '/pecado-original';
  if (navigate && (location.pathname !== path || history.state?.albumView !== view)) {
    history.pushState({ albumView: view }, '', path);
  }
  document.title = song ? `${song.title} | El pecado original | JoreCamilo` : 'El pecado original (2026) | JoreCamilo';
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
  canonical.href = `https://jorecamilo.com${path}`;
  document.documentElement.classList.toggle('vista-brillo', view === 'parte:brillo');
  document.documentElement.classList.toggle('tema-blanco', view === 'parte:claridad' || song?.part === 'claridad');
  if (!song) player.conceal();
  field.dataset.cancion = view;
  field.dataset.parte = view.startsWith('parte:') ? view.slice(6) : '';
  rain.hide(); rainField.hidden = true; eye.hide(); songVisual.hide(); video.pause(); video.hidden = true; artist.hidden = true;
  field.setAttribute('aria-hidden', 'false');
  for (const item of document.querySelectorAll('.cancion-trigger')) {
    if (item.dataset.cancion === view) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  if (view === 'parte:brillo') { rainField.hidden = false; rain.show(true); }
  else if (view === 'album') eye.show();
  else if (view === 'artista') artist.hidden = false;
  else if (['parte:oscuridad', 'parte:claridad'].includes(view) || song) {
    video.hidden = false; video.muted = true;
    if (song) { albumParts.open(song.part); player.select(song.id); player.show(); songVisual.show(); }
    video.play().catch(error => { if (error.name !== 'AbortError') console.warn('COJITO_PLAY', error.message); });
  }
}
for (const button of document.querySelectorAll('.cancion-trigger')) button.addEventListener('click', event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault(); showView(button.dataset.cancion, { navigate: true });
});
for (const id of ['oscuridad', 'claridad', 'brillo']) document.getElementById('parte-' + id).addEventListener('click', () => showView('parte:' + id, { navigate: true }));
document.getElementById('album-vista-trigger').addEventListener('click', () => showView('album', { navigate: true }));
document.getElementById('artista-vista-trigger').addEventListener('click', () => showView('artista', { navigate: true }));
function restoreRoute() {
  const song = songFromPath(location.pathname);
  showView(song?.id ?? history.state?.albumView ?? 'album');
  if (!song) albumParts.open(selected.startsWith('parte:') ? selected.slice(6) : null);
}
window.addEventListener('popstate', restoreRoute);
requestAnimationFrame(restoreRoute);
window.addEventListener('pagehide', () => { rain.hide(); eye.hide(); player.hide(); songVisual.hide(); video.pause(); });
window.addEventListener('pageshow', event => { if (event.persisted) showView(selected); });
