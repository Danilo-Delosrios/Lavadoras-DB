import { listar, obtener } from '../datos/db.js';
import { exportar } from '../datos/copia.js';
import { diaDe, resumenDia } from '../logica/resumen.js';
import { tiempoCobrable } from '../logica/alquiler.js';
import { reloj, nombreDe } from '../logica/formato.js';
import { guardarArchivo } from './archivo.js';
import { h, pesos, punto, textoOracion } from './comun.js';

export async function dia(navegar) {
  const fecha = diaDe(Date.now());
  const [alquileres, clientes, escrita, lavadoras, config] = await Promise.all(
    [listar('alquileres'), listar('clientes'), obtener('oraciones', fecha), listar('lavadoras'), obtener('config', 'config')]);
  const calles = await listar('calles');
  const r = resumenDia(alquileres, fecha);
  const aviso = h('p', { role: 'status' });
  const cerrar = async () => {
    aviso.textContent = await guardarArchivo(`lavadoras-${fecha}.json`, await exportar(), 'application/json');
  };
  const renglon = (a, i) => h('button', { className: 'renglon', onclick: () => navegar('editar', { alquilerId: a.id }) },
    h('i', {}, `${i + 1}-`),
    h('span', {}, punto(clientes.find((c) => c.id === a.clienteId), calles), clientes.find((c) => c.id === a.clienteId)?.nombre ?? 'Cliente',
      h('small', {}, `${nombreDe(lavadoras.find((l) => l.id === a.lavadoraId))} · ${reloj(tiempoCobrable(a, a.fin, a.tarifa ?? config))} · ${a.formaPago}`)),
    h('b', {}, pesos(a.valor)));
  const nota = (texto, valor, clase) => h('div', { className: `ficha ${clase}` }, h('span', {}, texto), h('b', {}, valor));
  const hoja = h('section', { className: 'cuaderno' },
    h('h2', {}, 'Oración'),
    h('button', { className: 'rezo oracion', onclick: () => navegar('oracion', { fecha, volver: 'dia' }) },
      textoOracion(escrita) || 'Toca aquí para escribir la oración de hoy…'),
    h('h2', {}, 'Alquileres de hoy'),
    r.servicios.length ? r.servicios.map(renglon) : h('p', { className: 'vacio' }, 'Todavía no hay cobros.'),
    h('div', { className: 'suma' }, h('span', {}, 'Total del día'), h('b', {}, pesos(r.total))));
  return {
    titulo: 'El día',
    subtitulo: new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()),
    contenido: [hoja,
      h('div', { className: 'rejilla' }, nota('Efectivo', pesos(r.efectivo), 'verde'), nota('Transferencia', pesos(r.transferencia), 'agua')),
      h('button', { className: 'boton oscuro', onclick: cerrar }, '✓ Cerrar el día (copia de seguridad)'), aviso],
  };
}
