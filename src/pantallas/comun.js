export function h(etiqueta, props = {}, ...hijos) {
  const el = Object.assign(document.createElement(etiqueta), props);
  el.append(...hijos.flat(Infinity).filter((x) => x != null && x !== false));
  return el;
}
export const duracion = (ms) => `${Math.floor(ms / 3600000)} h ${Math.floor(ms / 60000) % 60} min`;
export const pesos = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export function vivo(etiqueta, props, texto) {
  const el = h(etiqueta, props, texto());
  const id = setInterval(() => { if (!el.isConnected) return clearInterval(id); el.textContent = texto(); }, 1000);
  return el;
}
export const TEXTO = { libre: 'Libre', 'en uso': 'En uso', pausa: 'En pausa', 'por cobrar': 'Por cobrar' };
export function dibujo(estado, progreso) {
  const el = h('span', { className: 'dibujo' }, h('img', { src: 'assets/icono-lavadora.png', alt: '' }),
    estado !== 'libre' && h('span', { className: 'anillo' }), estado === 'en uso' && h('span', { className: 'burbujas' }));
  el.style.setProperty('--p', progreso);
  return el;
}
