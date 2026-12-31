import { listar, obtener } from '../datos/db.js';
import { estadoLavadora } from '../logica/alquiler.js';
import { h, duracion, dibujo, TEXTO } from './comun.js';

export async function inicio(navegar) {
  const [lavadoras, alquileres, clientes, config] = await Promise.all(
    [listar('lavadoras'), listar('alquileres'), listar('clientes'), obtener('config', 'config')]);
  const tarjetas = lavadoras.filter((l) => l.activa).sort((a, b) => a.numero - b.numero).map((l) => {
    const { estado, progreso, ms, alquiler } = estadoLavadora(l, alquileres, Date.now(), config);
    const cliente = alquiler && clientes.find((c) => c.id === alquiler.clienteId);
    return h('button', {
      className: `lavadora ${estado.replace(' ', '-')}`,
      onclick: () => navegar('panel', { lavadoraId: l.id }),
    }, dibujo(estado, progreso), h('b', {}, `${l.numero} · ${cliente?.nombre ?? TEXTO[estado]}`),
    h('span', {}, alquiler ? `${TEXTO[estado]} · ${duracion(ms)}` : 'Toca para ver'));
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
