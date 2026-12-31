import { abrirDB } from './datos/db.js';
import { inicio } from './pantallas/inicio.js';
import { nuevo } from './pantallas/nuevo.js';

const PANTALLAS = { inicio, nuevo };
let actual = 'inicio';
let turno = 0;
const $ = (id) => document.getElementById(id);

async function navegar(pantalla, params) {
  const mio = ++turno;
  const vista = await PANTALLAS[pantalla](navegar, params);
  if (mio !== turno) return;
  actual = pantalla;
  $('titulo').textContent = vista.titulo;
  $('subtitulo').textContent = vista.subtitulo;
  $('pantalla').replaceChildren(...vista.contenido);
}

abrirDB().then(() => {
  navigator.storage?.persist?.();
  $('ir-inicio').onclick = () => navegar('inicio');
  navegar('inicio');
  const refrescar = () => { if (actual === 'inicio') navegar('inicio'); };
  setInterval(refrescar, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refrescar(); });
}).catch(() => { $('pantalla').textContent = 'No se pudo abrir el almacenamiento del dispositivo.'; });
