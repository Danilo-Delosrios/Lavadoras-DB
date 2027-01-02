import { listar, obtener, guardar, iniciarAlquiler } from '../datos/db.js';
import { puedeIniciar } from '../logica/horario.js';
import { estadoLavadora } from '../logica/alquiler.js';
import { nombreDe } from '../logica/formato.js';
import { h, tarjetaCliente, selectorVista, camposCliente } from './comun.js';
import { buscarClientes } from '../logica/clientes.js';

export async function nuevo(navegar, { lavadoraId } = {}) {
  const [lavadoras, alquileres, clientes, config] = await Promise.all(
    [listar('lavadoras'), listar('alquileres'), listar('clientes'), obtener('config', 'config')]);
  const calles = await listar('calles');
  const libres = lavadoras.filter((l) => l.activa && estadoLavadora(l, alquileres, Date.now(), config).estado === 'libre')
    .sort((a, b) => a.numero - b.numero);
  let cliente = null;
  let lavadora = libres.find((l) => l.id === lavadoraId)?.id ?? null;

  const buscar = h('input', { type: 'search', autocomplete: 'off' });
  const buscarEl = h('label', {}, 'Buscar cliente', buscar);
  const campos = camposCliente({}, calles);
  const lista = h('div', { className: 'lista' });
  const formulario = h('details', {}, h('summary', {}, '+ Cliente nuevo'), campos.els);
  const vista = selectorVista(lista);
  const pintar = () => {
    lista.replaceChildren(...buscarClientes(clientes, buscar.value)
      .slice(0, 8)
      .map((c) => {
        const ocupado = alquileres.find((x) => x.clienteId === c.id && !x.cobradoEn);
        const el = tarjetaCliente(c, calles, { disabled: Boolean(ocupado), onclick: () => { cliente = c.id; formulario.open = false; pintar(); } },
          ocupado && `Tiene ${nombreDe(lavadoras.find((l) => l.id === ocupado.lavadoraId))}`);
        el.classList.toggle('elegida', c.id === cliente);
        return el;
      }));
  };
  buscar.oninput = pintar;
  formulario.ontoggle = () => { if (formulario.open) { cliente = null; pintar(); } };
  pintar();

  const opciones = libres.map((l) => h('button', { className: 'opcion' },
    h('b', {}, nombreDe(l))));
  const marcar = () => opciones.forEach((b, i) => b.classList.toggle('elegida', libres[i].id === lavadora));
  opciones.forEach((b, i) => { b.onclick = () => { lavadora = libres[i].id; marcar(); }; });
  marcar();

  const aviso = h('p', { className: 'aviso', role: 'alert' });
  const boton = h('button', { className: 'boton oscuro' }, '▶ Iniciar');
  if (!puedeIniciar(new Date(), config)) {
    boton.disabled = true;
    aviso.textContent = 'Fuera de horario: no se pueden iniciar alquileres ahora.';
  }
  boton.onclick = async () => {
    const esNuevo = formulario.open;
    aviso.textContent = '';
    if (esNuevo ? !campos.leer() : !cliente) {
      aviso.textContent = esNuevo ? 'Escribe el nombre y la calle o dirección.' : 'Elige un cliente.';
      return;
    }
    if (!lavadora) { aviso.textContent = 'Elige una lavadora libre.'; return; }
    if (!puedeIniciar(new Date(), config)) { aviso.textContent = 'Ya está fuera de horario.'; return; }
    boton.disabled = true;
    try {
      if (esNuevo) {
        const c = await guardar('clientes', campos.leer());
        clientes.push(c);
        cliente = c.id;
        formulario.open = false;
      }
      await iniciarAlquiler({ clienteId: cliente, lavadoraId: lavadora, inicio: Date.now() });
      navegar('inicio');
    } catch (e) {
      aviso.textContent = e.message;
      boton.disabled = false;
    }
  };
  return {
    titulo: 'Nuevo',
    subtitulo: lavadoraId && lavadora ? nombreDe(libres.find((l) => l.id === lavadora)) : 'Alquiler',
    contenido: [
      h('h2', {}, lavadoraId && lavadora ? 'Cliente' : '1. Cliente'), buscarEl, vista, lista, formulario,
      lavadoraId && lavadora ? null : h('h2', {}, '2. Lavadora'),
      lavadoraId && lavadora ? null : libres.length ? h('div', { className: 'rejilla' }, opciones) : h('p', {}, 'No hay lavadoras libres.'),
      h('p', {}, 'El tiempo cuenta después de 5 minutos de cortesía.'),
      aviso, boton,
    ],
  };
}
