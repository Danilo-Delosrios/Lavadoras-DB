import { obtener, guardar } from '../datos/db.js';
import { diaDe } from '../logica/resumen.js';
import { h } from './comun.js';

export async function oracion(navegar, { fecha = diaDe(Date.now()), volver = 'inicio' } = {}) {
  const actual = await obtener('oraciones', fecha);
  const texto = h('textarea', { className: 'oracion', value: actual?.texto ?? '', placeholder: 'Escribe aquí la oración…', ariaLabel: 'Oración' });
  const titulo = h('input', { value: actual?.titulo ?? '', placeholder: 'Título (opcional)', ariaLabel: 'Título' });
  const subtitulo = h('input', { value: actual?.subtitulo ?? '', placeholder: 'Subtítulo (opcional)', ariaLabel: 'Subtítulo' });
  const salir = () => navegar(volver, volver === 'inicio' ? undefined : { fecha });
  return { titulo: 'Oración', subtitulo: fecha.split('-').reverse().join('/'), contenido: [
    titulo, subtitulo,
    h('div', { className: 'pergamino' }, texto, h('p', { className: 'amen' }, 'Amén.')),
    h('button', { className: 'boton oscuro', onclick: async () => { await guardar('oraciones', { fecha, titulo: titulo.value.trim(), subtitulo: subtitulo.value.trim(), texto: texto.value.trim() }); salir(); } }, 'Guardar'),
    h('button', { className: 'boton', onclick: salir }, 'Cancelar')] };
}
