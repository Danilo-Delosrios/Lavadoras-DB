import { listar } from '../datos/db.js';
import { diaDe, resumenDia } from '../logica/resumen.js';
import { h, pesos } from './comun.js';

export const fechaLarga = (fecha) => new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${fecha}T12:00`));

export async function historial(navegar) {
  const alquileres = await listar('alquileres');
  const fechas = [...new Set(alquileres.filter((a) => a.cobradoEn).map((a) => diaDe(a.cobradoEn)))].sort().reverse();
  return { titulo: 'Historial', subtitulo: 'Días con cobros', contenido: [
    fechas.length ? h('div', { className: 'lista' }, fechas.map((fecha) => {
      const r = resumenDia(alquileres, fecha);
      return h('button', { className: 'opcion', onclick: () => navegar('dia', { fecha }) },
        h('b', {}, `${fechaLarga(fecha)} · ${pesos(r.total)}`),
        h('span', {}, `${r.servicios.length} ${r.servicios.length === 1 ? 'alquiler' : 'alquileres'}`));
    })) : h('p', {}, 'Todavía no hay cobros.')] };
}
