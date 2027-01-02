import { listar, guardar } from '../datos/db.js';
import { buscarClientes } from '../logica/clientes.js';
import { h, tarjetaCliente, selectorVista, camposCliente } from './comun.js';

export async function clientes(navegar) {
  const calles = await listar('calles');
  const todos = (await listar('clientes')).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const buscar = h('input', { type: 'search', placeholder: 'Buscar por nombre o celular', ariaLabel: 'Buscar cliente' });
  const lista = h('div', { className: 'lista' });
  const pintar = () => lista.replaceChildren(...buscarClientes(todos, buscar.value).map((c) =>
    tarjetaCliente(c, calles, { onclick: () => navegar('cliente', { cliente: c }) })));
  buscar.oninput = pintar;
  const vista = selectorVista(lista);
  pintar();
  const fila = (x = { color: '#E53935' }) => {
    const nombre = h('input', { value: x.nombre ?? '', placeholder: 'Nueva calle', ariaLabel: 'Nombre de la calle' });
    const color = h('input', { type: 'color', value: x.color, ariaLabel: 'Color' });
    return h('fieldset', {}, nombre, color, h('button', { className: 'boton', onclick: async () => {
      if (!nombre.value.trim()) return;
      await guardar('calles', { ...x, nombre: nombre.value.trim(), color: color.value });
      navegar('clientes');
    } }, x.id ? 'Guardar calle' : '+ Agregar calle'));
  };
  const seccion = h('details', {}, h('summary', {}, 'Calles y colores'), calles.map(fila), fila());
  return { titulo: 'Clientes', subtitulo: `${todos.length} guardados`, contenido: [seccion, buscar, vista, lista,
    h('button', { className: 'boton oscuro', onclick: () => navegar('cliente') }, '+ Cliente nuevo')] };
}

export async function cliente(navegar, { cliente: c = {} } = {}) {
  const campos = camposCliente(c, await listar('calles'));
  const aviso = h('p', { className: 'aviso', role: 'alert' });
  const boton = h('button', { className: 'boton oscuro', onclick: async () => {
    const datos = campos.leer();
    if (!datos) { aviso.textContent = 'Escribe el nombre y la calle o dirección.'; return; }
    boton.disabled = true;
    await guardar('clientes', { ...c, ...datos });
    navegar('clientes');
  } }, 'Guardar');
  return { titulo: 'Cliente', subtitulo: c.id ? 'Corregir datos' : 'Nuevo', contenido: [...campos.els, aviso, boton,
    h('button', { className: 'boton', onclick: () => navegar('clientes') }, 'Cancelar')] };
}
