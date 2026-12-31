const limpio = (s = '') => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const sinEspacios = (s) => limpio(s).replace(/\s/g, '');

export function buscarClientes(lista, texto) {
  const q = limpio(texto);
  return lista.filter((c) => !q || limpio(c.nombre).includes(q) || sinEspacios(c.celular).includes(sinEspacios(q)));
}
