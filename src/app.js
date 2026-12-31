import { abrirDB } from './datos/db.js';
import { dia } from './pantallas/dia.js';
import { oracion } from './pantallas/oracion.js';
import { clientes, cliente } from './pantallas/clientes.js';
import { ajustes } from './pantallas/ajustes.js';
import { inicio } from './pantallas/inicio.js';
import { nuevo } from './pantallas/nuevo.js';
import { panel, cobro, editar } from './pantallas/panel.js';

const PANTALLAS = { inicio, nuevo, panel, cobro, editar, dia, oracion, clientes, cliente, ajustes };
const PESTANAS = ['inicio', 'dia', 'clientes', 'ajustes'];
let actual = 'inicio';
let turno = 0;
let ultimos;
const $ = (id) => document.getElementById(id);

async function navegar(pantalla, params) {
  const mio = ++turno;
  const vista = await PANTALLAS[pantalla](navegar, params);
  if (mio !== turno) return;
  const cambio = actual !== pantalla;
  actual = pantalla;
  const pestana = pantalla === 'ajustes' ? 'ajustes' : pantalla.startsWith('cliente') ? 'clientes'
    : pantalla === 'dia' || params?.volver === 'dia' || params?.alquilerId ? 'dia' : 'inicio';
  for (const p of PESTANAS) $(`ir-${p}`).classList.toggle('activa', p === pestana);
  document.querySelector('nav').style.setProperty('--i', PESTANAS.indexOf(pestana));
  ultimos = params;
  $('titulo').textContent = vista.titulo;
  $('subtitulo').textContent = vista.subtitulo;
  $('pantalla').replaceChildren(...vista.contenido);
  if (cambio) {
    $('pantalla').classList.remove('entra');
    void $('pantalla').offsetWidth; // reinicia la animación
    $('pantalla').classList.add('entra');
  }
}

abrirDB().then(() => {
  navigator.storage?.persist?.();
  for (const p of PESTANAS) $(`ir-${p}`).onclick = () => navegar(p);
  navegar('inicio');
  const refrescar = () => {
    if (['inicio', 'panel'].includes(actual) && !document.querySelector('.confirmar:not([hidden])')
      && ![...document.querySelectorAll('#pantalla input')].some((i) => i === document.activeElement || i.value !== i.defaultValue)) navegar(actual, ultimos);
  };
  setInterval(refrescar, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refrescar(); });
}).catch(() => { $('pantalla').textContent = 'No se pudo abrir el almacenamiento del dispositivo.'; });
navigator.serviceWorker?.register('sw.js');
