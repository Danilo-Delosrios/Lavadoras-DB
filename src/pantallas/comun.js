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

export const calleDe = (c, calles) => calles.find((x) => x.id === c?.calleId);
export const direccionDe = (c, calles) => [calleDe(c, calles)?.nombre, c?.direccion].filter(Boolean).join(' · ');
export function punto(c, calles) {
  const calle = calleDe(c, calles);
  if (!calle) return null;
  const el = h('i', { className: 'punto', title: calle.nombre });
  el.style.background = calle.color;
  return el;
}
export function tarjetaCliente(c, calles, props = {}, nota = '') {
  const el = h('button', { className: 'opcion cliente', ...props }, h('b', {}, punto(c, calles), c.nombre),
    h('span', {}, nota || [direccionDe(c, calles), c.celular].filter(Boolean).join(' · ')));
  const color = calleDe(c, calles)?.color;
  if (color) el.style.borderLeft = `14px solid ${color}`;
  return el;
}
export function selectorVista(lista) {
  const poner = (v) => { lista.className = v; boton.textContent = v === 'rejilla' ? '☰ Ver como lista' : '▦ Ver en recuadros'; try { localStorage.setItem('vista', v); } catch {} };
  const boton = h('button', { className: 'boton', onclick: () => poner(lista.className === 'rejilla' ? 'lista' : 'rejilla') });
  let v; try { v = localStorage.getItem('vista'); } catch {}
  poner(v || 'lista');
  return boton;
}
export const textoOracion = (o) => [o?.titulo, o?.subtitulo, o?.texto].filter(Boolean).join('\n');
export function camposCliente(c, calles) {
  const nombre = h('input', { value: c.nombre ?? '', autocomplete: 'off' });
  const calle = h('select', {}, h('option', { value: '' }, 'Sin calle'), calles.map((x) => h('option', { value: x.id }, x.nombre)));
  calle.value = c.calleId ?? '';
  const direccion = h('input', { value: c.direccion ?? '', autocomplete: 'off' });
  const celular = h('input', { type: 'tel', value: c.celular ?? '' });
  return {
    els: [['Nombre', nombre], ['Calle', calle], ['Casa o referencia', direccion], ['Celular (opcional)', celular]].map(([t, i]) => h('label', {}, t, i)),
    leer: () => {
      const d = { nombre: nombre.value.trim(), calleId: calle.value, direccion: direccion.value.trim(), celular: celular.value.trim() };
      return d.nombre && (d.calleId || d.direccion) ? d : null;
    },
  };
}
