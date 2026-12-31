import { listar, obtener } from '../datos/db.js';
import { estadoLavadora } from '../logica/alquiler.js';
import { h, duracion } from './comun.js';

const TEXTO = { libre: 'Libre', 'en uso': 'En uso', pausa: 'En pausa' };

export async function inicio(navegar) {
  const [lavadoras, alquileres, clientes, config] = await Promise.all(
    [listar('lavadoras'), listar('alquileres'), listar('clientes'), obtener('config', 'config')]);
  const tarjetas = lavadoras.filter((l) => l.activa).sort((a, b) => a.numero - b.numero).map((l) => {
    const { estado, progreso, ms, alquiler } = estadoLavadora(l, alquileres, Date.now(), config);
    const cliente = alquiler && clientes.find((c) => c.id === alquiler.clienteId);
    const dibujo = h('span', { className: 'dibujo' }, h('img', { src: 'assets/icono-lavadora.png', alt: '' }),
      alquiler && h('span', { className: 'anillo' }),
      estado === 'en uso' && h('span', { className: 'burbujas' }));
    dibujo.style.setProperty('--p', progreso);
    return h('button', {
      className: `lavadora ${estado.replace(' ', '-')}`,
      disabled: estado !== 'libre',
      onclick: () => navegar('nuevo', { lavadoraId: l.id }),
    }, dibujo, h('b', {}, `${l.numero} · ${cliente?.nombre ?? TEXTO[estado]}`),
    h('span', {}, alquiler ? `${TEXTO[estado]} · ${duracion(ms)}` : 'Toca para alquilar'));
  });
  return {
    titulo: '¡Hola!',
    subtitulo: new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()),
    contenido: [
      h('div', { className: 'rejilla' }, tarjetas),
      h('button', { className: 'boton oscuro', onclick: () => navegar('nuevo') }, '+ Nuevo alquiler'),
    ],
  };
}
