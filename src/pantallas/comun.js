export function h(etiqueta, props = {}, ...hijos) {
  const el = Object.assign(document.createElement(etiqueta), props);
  el.append(...hijos.flat().filter((x) => x != null && x !== false));
  return el;
}
export const duracion = (ms) => `${Math.floor(ms / 3600000)} h ${Math.floor(ms / 60000) % 60} min`;
