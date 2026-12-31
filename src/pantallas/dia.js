import { listar, obtener } from '../datos/db.js';
import { exportar } from '../datos/copia.js';
import { diaDe, resumenDia } from '../logica/resumen.js';
import { h, pesos } from './comun.js';

const fila = (a, b) => h('div', { className: 'fila' }, h('span', {}, a), h('b', {}, b));

export async function dia(navegar, { fecha = diaDe(Date.now()) } = {}) {
  const [alquileres, clientes, escrita] = await Promise.all(
    [listar('alquileres'), listar('clientes'), obtener('oraciones', fecha)]);
  const r = resumenDia(alquileres, fecha);
  const hoy = diaDe(Date.now());
  const fin = new Date(`${fecha}T12:00`);
  const mover = (n) => { const d = new Date(fin); d.setDate(d.getDate() + n); navegar('dia', { fecha: diaDe(d) }); };
  const boton = (texto, onclick, extra = {}) => h('button', { className: 'boton', onclick, ...extra }, texto);
  const aviso = h('p', { role: 'status' });
  const cerrar = async () => {
    const url = URL.createObjectURL(new Blob([await exportar()], { type: 'application/json' }));
    h('a', { href: url, download: `lavadoras-${hoy}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    aviso.textContent = 'Copia enviada a Descargas. Revisa que el archivo esté allí.';
  };
  return { titulo: 'El día', subtitulo: new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(fin), contenido: [
    h('div', { className: 'rejilla' }, boton('‹ Anterior', () => mover(-1)), boton('Siguiente ›', () => mover(1), { disabled: fecha >= hoy })),
    h('div', { className: 'centro' }, h('span', {}, `Total cobrado · ${r.servicios.length} ${r.servicios.length === 1 ? 'servicio' : 'servicios'}`), h('span', { className: 'total' }, pesos(r.total))),
    fila('Efectivo', pesos(r.efectivo)), fila('Transferencia', pesos(r.transferencia)),
    h('div', { className: 'lista' }, r.servicios.map((a) => h('button', {
      className: 'opcion', onclick: () => navegar('editar', { alquilerId: a.id }),
    }, h('b', {}, `${clientes.find((c) => c.id === a.clienteId)?.nombre ?? 'Cliente'} · ${pesos(a.valor)}`),
    h('span', {}, `${a.formaPago} · toca para corregir`)))),
    h('b', {}, 'Oración'), h('p', { className: 'texto oracion pergamino' }, escrita?.texto || 'Sin oración este día.'),
    boton('✎ Escribir oración', () => navegar('oracion', { fecha, volver: 'dia' })),
    fecha === hoy && boton('✓ Cerrar el día', cerrar, { className: 'boton oscuro' }), aviso] };
}
