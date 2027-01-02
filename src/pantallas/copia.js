import { leerCopia } from '../datos/copia.js';
import { resumenDia, diaDe } from '../logica/resumen.js';
import { nombreDe } from '../logica/formato.js';
import { h, pesos, punto, textoOracion } from './comun.js';

// Solo lee el archivo: no escribe nada en los datos actuales
export async function copia() {
  const archivo = h('input', { type: 'file', accept: '.json,application/json', ariaLabel: 'Archivo de copia' });
  const fecha = h('input', { type: 'date', ariaLabel: 'Día' });
  const salida = h('div', { className: 'lista' });
  let d;
  const pintar = () => {
    const r = resumenDia(d.alquileres, fecha.value);
    salida.replaceChildren(h('b', {}, `Total ${pesos(r.total)}`),
      h('p', {}, `Efectivo ${pesos(r.efectivo)} · Transferencia ${pesos(r.transferencia)}`),
      ...r.servicios.map((a) => {
        const c = d.clientes.find((x) => x.id === a.clienteId);
        return h('p', {}, punto(c, d.calles), `${c?.nombre ?? 'Cliente'} · ${nombreDe(d.lavadoras.find((l) => l.id === a.lavadoraId))} · ${pesos(a.valor)} · ${a.formaPago}`);
      }),
      h('p', { className: 'texto oracion' }, textoOracion(d.oraciones.find((o) => o.fecha === fecha.value))));
  };
  archivo.onchange = async () => {
    try {
      d = leerCopia(await archivo.files[0].text());
      const ultimo = Math.max(0, ...d.alquileres.map((a) => a.cobradoEn ?? 0));
      fecha.value = diaDe(ultimo || Date.now());
      pintar();
    } catch (e) { d = null; salida.replaceChildren(e.message); }
  };
  fecha.onchange = () => { if (d && fecha.value) pintar(); };
  return { titulo: 'Ver copia', subtitulo: 'Solo consulta', contenido: [archivo, fecha, salida] };
}
