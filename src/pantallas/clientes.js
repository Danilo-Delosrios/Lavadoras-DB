import { listar, guardar } from '../datos/db.js';
import { buscarClientes } from '../logica/clientes.js';
import { h } from './comun.js';

export async function clientes(navegar) {
  const todos = (await listar('clientes')).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const buscar = h('input', { type: 'search', placeholder: 'Buscar por nombre o celular', ariaLabel: 'Buscar cliente' });
  const lista = h('div', { className: 'lista' });
  const pintar = () => lista.replaceChildren(...buscarClientes(todos, buscar.value).map((c) =>
    h('button', { className: 'opcion', onclick: () => navegar('cliente', { cliente: c }) },
      h('b', {}, c.nombre), h('span', {}, `${c.direccion} · ${c.celular}`))));
  buscar.oninput = pintar;
  pintar();
  return { titulo: 'Clientes', subtitulo: `${todos.length} guardados`, contenido: [buscar, lista,
    h('button', { className: 'boton oscuro', onclick: () => navegar('cliente') }, '+ Cliente nuevo')] };
}

export async function cliente(navegar, { cliente: c = {} } = {}) {
  const campos = [['nombre', 'Nombre'], ['direccion', 'Dirección'], ['celular', 'Celular']]
    .map(([k, texto]) => [k, texto, h('input', { value: c[k] ?? '', autocomplete: 'off' })]);
  const aviso = h('p', { className: 'aviso', role: 'alert' });
  const boton = h('button', { className: 'boton oscuro', onclick: async () => {
    const datos = Object.fromEntries(campos.map(([k, , input]) => [k, input.value.trim()]));
    if (!Object.values(datos).every(Boolean)) { aviso.textContent = 'Completa los tres datos.'; return; }
    boton.disabled = true;
    await guardar('clientes', { ...c, ...datos });
    navegar('clientes');
  } }, 'Guardar');
  return { titulo: 'Cliente', subtitulo: c.id ? 'Corregir datos' : 'Nuevo', contenido: [
    ...campos.map(([, texto, input]) => h('label', {}, texto, input)), aviso, boton,
    h('button', { className: 'boton', onclick: () => navegar('clientes') }, 'Cancelar')] };
}
