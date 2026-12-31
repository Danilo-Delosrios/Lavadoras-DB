import { abrirDB } from './datos/db.js';
import { dia } from './pantallas/dia.js';
import { oracion } from './pantallas/oracion.js';
import { inicio } from './pantallas/inicio.js';
import { nuevo } from './pantallas/nuevo.js';
import { panel, cobro, editar } from './pantallas/panel.js';

const PANTALLAS = { inicio, nuevo, panel, cobro, editar, dia, oracion };
let actual = 'inicio';
let turno = 0;
let ultimos;
const $ = (id) => document.getElementById(id);

async function navegar(pantalla, params) {
  const mio = ++turno;
  const vista = await PANTALLAS[pantalla](navegar, params);
  if (mio !== turno) return;
  actual = pantalla;
  const pestana = pantalla === 'dia' || params?.volver === 'dia' || (params?.alquilerId) ? 'ir-dia' : 'ir-inicio';
  for (const id of ['ir-inicio', 'ir-dia']) $(id).classList.toggle('activa', id === pestana);
  ultimos = params;
  $('titulo').textContent = vista.titulo;
  $('subtitulo').textContent = vista.subtitulo;
  $('pantalla').replaceChildren(...vista.contenido);
}

abrirDB().then(() => {
  navigator.storage?.persist?.();
  $('ir-inicio').onclick = () => navegar('inicio');
  $('ir-dia').onclick = () => navegar('dia');
  navegar('inicio');
  const refrescar = () => {
    if (['inicio', 'panel'].includes(actual) && !document.querySelector('.confirmar:not([hidden])')) navegar(actual, ultimos);
  };
  setInterval(refrescar, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refrescar(); });
}).catch(() => { $('pantalla').textContent = 'No se pudo abrir el almacenamiento del dispositivo.'; });
