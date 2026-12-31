import { listar, obtener } from '../datos/db.js';
import { exportar } from '../datos/copia.js';
import { diaDe, resumenDia } from '../logica/resumen.js';
import { tiempoCobrable } from '../logica/alquiler.js';
import { reloj, nombreDe } from '../logica/formato.js';
import { crearPDF } from '../logica/pdf.js';
import { guardarArchivo } from './archivo.js';
import { fechaLarga } from './historial.js';
import { h, pesos } from './comun.js';

const fila = (a, b) => h('div', { className: 'fila' }, h('span', {}, a), h('b', {}, b));

export async function dia(navegar, { fecha = diaDe(Date.now()) } = {}) {
  const [alquileres, clientes, escrita, lavadoras, config] = await Promise.all(
    [listar('alquileres'), listar('clientes'), obtener('oraciones', fecha), listar('lavadoras'), obtener('config', 'config')]);
  const r = resumenDia(alquileres, fecha);
  const hoy = diaDe(Date.now());
  const fin = new Date(`${fecha}T12:00`);
  const mover = (n) => { const d = new Date(fin); d.setDate(d.getDate() + n); navegar('dia', { fecha: diaDe(d) }); };
  const boton = (texto, onclick, extra = {}) => h('button', { className: 'boton', onclick, ...extra }, texto);
  const aviso = h('p', { role: 'status' });
  const quien = (a) => clientes.find((c) => c.id === a.clienteId)?.nombre ?? 'Cliente';
  const cual = (a) => nombreDe(lavadoras.find((l) => l.id === a.lavadoraId));
  const cuanto = (a) => reloj(tiempoCobrable(a, a.fin, a.tarifa ?? config));
  const cerrar = async () => {
    aviso.textContent = await guardarArchivo(`lavadoras-${hoy}.json`, await exportar(), 'application/json');
  };
  const pdf = async () => {
    const lineas = ['Variedades e Internet Donde Bradis', `Alquileres del ${fechaLarga(fecha)}`, '',
      ...r.servicios.flatMap((a, i) => [`${i + 1}. ${quien(a)} - ${cual(a)}`, `    Tiempo ${cuanto(a)}  |  ${pesos(a.valor)}  |  ${a.formaPago}`]),
      '', `Alquileres: ${r.servicios.length}`, `Efectivo: ${pesos(r.efectivo)}`, `Transferencia: ${pesos(r.transferencia)}`, `TOTAL: ${pesos(r.total)}`];
    aviso.textContent = await guardarArchivo(`alquileres-${fecha}.pdf`, crearPDF(lineas), 'application/pdf');
  };
  return { titulo: 'El día', subtitulo: new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(fin), contenido: [
    h('div', { className: 'rejilla' }, boton('‹ Anterior', () => mover(-1)), boton('Siguiente ›', () => mover(1), { disabled: fecha >= hoy })),
    h('div', { className: 'centro' }, h('span', {}, `Total cobrado · ${r.servicios.length} ${r.servicios.length === 1 ? 'servicio' : 'servicios'}`), h('span', { className: 'total' }, pesos(r.total))),
    fila('Efectivo', pesos(r.efectivo)), fila('Transferencia', pesos(r.transferencia)),
    h('div', { className: 'lista' }, r.servicios.map((a) => h('button', {
      className: 'opcion', onclick: () => navegar('editar', { alquilerId: a.id }),
    }, h('b', {}, `${quien(a)} · ${pesos(a.valor)}`),
    h('span', {}, `${cual(a)} · ${cuanto(a)} · ${a.formaPago}`)))),
    r.servicios.length ? h('p', {}, 'Toca un alquiler para corregirlo.') : null,
    boton('📅 Ver historial', () => navegar('historial')),
    boton('⬇ Resumen en PDF', pdf),
    h('b', {}, 'Oración'), h('p', { className: 'texto oracion pergamino' }, escrita?.texto || 'Sin oración este día.'),
    boton('✎ Escribir oración', () => navegar('oracion', { fecha, volver: 'dia' })),
    fecha === hoy && boton('✓ Cerrar el día (copia de seguridad)', cerrar, { className: 'boton oscuro' }), aviso] };
}
