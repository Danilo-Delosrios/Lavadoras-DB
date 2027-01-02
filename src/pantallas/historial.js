import { listar, obtener } from '../datos/db.js';
import { diaDe, resumenDia } from '../logica/resumen.js';
import { resumenMes, celdas, nivel, mesDe } from '../logica/estadisticas.js';
import { tiempoCobrable } from '../logica/alquiler.js';
import { reloj, nombreDe } from '../logica/formato.js';
import { crearPDF } from '../logica/pdf.js';
import { guardarArchivo } from './archivo.js';
import { h, pesos, punto, textoOracion } from './comun.js';

const formato = (fecha, opciones) => new Intl.DateTimeFormat('es-CO', opciones).format(new Date(`${fecha}T12:00`));
const fechaLarga = (fecha) => formato(fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fila = (a, b) => h('div', { className: 'fila' }, h('span', {}, a), h('b', {}, b));
const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const NOMBRES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export async function historial(navegar, { fecha, mes = fecha?.slice(0, 7) ?? mesDe(Date.now()), vista = 'calendario' } = {}) {
  const [alquileres, clientes, lavadoras, config, oraciones] = await Promise.all([listar('alquileres'), listar('clientes'),
    listar('lavadoras'), obtener('config', 'config'), listar('oraciones')]);
  const calles = await listar('calles');
  const hoy = diaDe(Date.now());
  const elegida = fecha ?? (hoy.startsWith(mes) ? hoy : null);
  const m = resumenMes(alquileres, mes);
  const mover = (n) => {
    const [a, b] = mes.split('-').map(Number);
    navegar('historial', { mes: diaDe(new Date(a, b - 1 + n, 1).getTime()).slice(0, 7), vista });
  };
  const boton = (texto, onclick, extra = {}) => h('button', { className: 'boton', onclick, ...extra }, texto);

  const calendario = h('div', { className: 'calendario' }, DIAS.map((d) => h('b', {}, d)), celdas(mes).map((f) => {
    if (!f) return h('span');
    const n = m.porDia[f] ?? 0;
    return h('button', { className: `dia nivel-${nivel(n)}${f === elegida ? ' marcado' : ''}`, ariaLabel: `${fechaLarga(f)}: ${n} alquileres`,
      onclick: () => navegar('historial', { fecha: f }) }, h('span', {}, String(Number(f.slice(8)))), h('b', {}, n ? String(n) : ''));
  }));

  const detalle = [];
  if (elegida) {
    const r = resumenDia(alquileres, elegida);
    const quien = (a) => clientes.find((c) => c.id === a.clienteId)?.nombre ?? 'Cliente';
    const cual = (a) => nombreDe(lavadoras.find((l) => l.id === a.lavadoraId));
    const cuanto = (a) => reloj(tiempoCobrable(a, a.fin, a.tarifa ?? config));
    const aviso = h('p', { role: 'status' });
    const pdf = async () => {
      const lineas = ['Variedades e Internet Donde Bradis', `Alquileres del ${fechaLarga(elegida)}`, '',
        ...r.servicios.flatMap((a, i) => [`${i + 1}. ${quien(a)} - ${cual(a)}`, `    Tiempo ${cuanto(a)}  |  ${pesos(a.valor)}  |  ${a.formaPago}`]),
        '', `Alquileres: ${r.servicios.length}`, `Efectivo: ${pesos(r.efectivo)}`, `Transferencia: ${pesos(r.transferencia)}`, `TOTAL: ${pesos(r.total)}`];
      aviso.textContent = await guardarArchivo(`alquileres-${elegida}.pdf`, crearPDF(lineas), 'application/pdf');
    };
    const oracion = textoOracion(oraciones.find((o) => o.fecha === elegida));
    detalle.push(h('h2', {}, formato(elegida, { weekday: 'long', day: 'numeric', month: 'long' })),
      fila('Total', pesos(r.total)),
      h('div', { className: 'lista' }, r.servicios.map((a) => h('button', { className: 'opcion',
        onclick: () => navegar('editar', { alquilerId: a.id, desde: 'historial', fecha: elegida }) },
        h('b', {}, punto(clientes.find((c) => c.id === a.clienteId), calles), `${quien(a)} · ${pesos(a.valor)}`), h('span', {}, `${cual(a)} · ${cuanto(a)} · ${a.formaPago}`)))),
      r.servicios.length ? boton('⬇ Resumen en PDF', pdf) : h('p', {}, 'No hubo alquileres cobrados este día.'),
      aviso,
      oracion ? h('p', { className: 'texto oracion pergamino' }, oracion) : null,
      elegida <= hoy ? boton('✎ Escribir oración', () => navegar('oracion', { fecha: elegida, volver: 'historial' })) : null);
  }

  const maximo = Math.max(1, ...m.semana);
  const ficha = (texto, valor, clase = '') => h('div', { className: `ficha ${clase}` }, h('span', {}, texto), h('b', {}, valor));
  const pestana = (id, texto) => h('button', { className: vista === id ? 'activa' : '', ariaPressed: String(vista === id),
    onclick: () => navegar('historial', { mes, fecha: elegida?.startsWith(mes) ? elegida : undefined, vista: id }) }, texto);
  const resumen = [
    h('div', { className: 'ficha oscura grande' }, h('span', {}, 'Total cobrado en el mes'), h('b', {}, pesos(m.total))),
    h('div', { className: 'rejilla' },
      ficha('Efectivo', pesos(m.efectivo), 'verde'), ficha('Transferencia', pesos(m.transferencia), 'agua'),
      ficha('Alquileres', String(m.cantidad)),
      ficha('Mejor día', m.mejor ? formato(m.mejor.fecha, { day: 'numeric', month: 'short' }) : 'Sin datos', 'amarilla')),
    h('h2', {}, 'Días con más movimiento'),
    h('div', { className: 'columnas' }, m.semana.map((n, i) => {
      const barra = h('i');
      barra.style.height = `${(n / maximo) * 90}px`;
      return h('div', { ariaLabel: `${NOMBRES[i]}: ${n}` }, h('b', {}, String(n)), barra, h('span', {}, NOMBRES[i].slice(0, 3)));
    }))];
  return { titulo: 'Historial', subtitulo: formato(`${mes}-01`, { month: 'long', year: 'numeric' }), contenido: [
    h('div', { className: 'segmentos' }, pestana('calendario', '📅 Calendario'), pestana('resumen', '📊 Resumen')),
    h('div', { className: 'mes' }, boton('‹', () => mover(-1), { ariaLabel: 'Mes anterior' }),
      h('b', {}, formato(`${mes}-01`, { month: 'long', year: 'numeric' })),
      boton('›', () => mover(1), { ariaLabel: 'Mes siguiente', disabled: mes >= hoy.slice(0, 7) })),
    ...(vista === 'resumen' ? resumen : [
      h('div', { className: 'tarjeta' }, calendario,
        h('p', { className: 'leyenda' }, 'Alquileres: ', ...[['1', '1–2'], ['2', '3–5'], ['3', '6 o más']].map(([n, t]) => h('span', { className: `nivel-${n}` }, t)))),
      detalle.length ? h('div', { className: 'tarjeta detalle' }, detalle) : h('p', {}, 'Toca un día para ver sus alquileres.')])] };
}
