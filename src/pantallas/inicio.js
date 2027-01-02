import { listar, obtener } from '../datos/db.js';
import { nombreDe, reloj } from '../logica/formato.js';
import { estadoLavadora, tiempoCobrable } from '../logica/alquiler.js';
import { h, vivo, dibujo, TEXTO, punto } from './comun.js';

export async function inicio(navegar) {
  const [lavadoras, alquileres, clientes, config] = await Promise.all(
    [listar('lavadoras'), listar('alquileres'), listar('clientes'), obtener('config', 'config')]);
  const calles = await listar('calles');
  const tarjetas = lavadoras.filter((l) => l.activa).sort((a, b) => a.numero - b.numero).map((l) => {
    const { estado, progreso, alquiler } = estadoLavadora(l, alquileres, Date.now(), config);
    const cliente = alquiler && clientes.find((c) => c.id === alquiler.clienteId);
    return h('button', {
      className: `lavadora ${estado.replace(' ', '-')}`,
      onclick: () => navegar(alquiler ? 'panel' : 'nuevo', { lavadoraId: l.id }),
    }, dibujo(estado, progreso), h('b', {}, punto(cliente, calles), `${nombreDe(l)} · ${cliente?.nombre ?? TEXTO[estado]}`),
    alquiler ? vivo('span', {}, () => `${TEXTO[estado]} · ${reloj(tiempoCobrable(alquiler, Date.now(), config))}`) : h('span', {}, 'Toca para ver'));
  });
  return {
    titulo: '¡Hola!',
    subtitulo: new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()),
    contenido: [
      h('div', { className: 'rejilla' }, tarjetas),
      h('button', { className: 'boton oscuro', onclick: () => navegar('nuevo') }, '+ Nuevo alquiler'),
      h('button', { className: 'boton', onclick: () => navegar('oracion') }, '✎ Oración de hoy'),
    ],
  };
}
