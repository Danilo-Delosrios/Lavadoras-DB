import { listar, obtener, guardar, cancelarAlquiler, eliminarAlquiler, modificarAlquiler, detener, cobrar, editarAlquiler } from '../datos/db.js';
import { estadoLavadora, tiempoCobrable, pausar, reanudar, reiniciar } from '../logica/alquiler.js';
import { calcularCobro, opcionesRedondeo } from '../logica/cobro.js';
import { nombreDe, reloj } from '../logica/formato.js';
import { diaDe } from '../logica/resumen.js';
import { h, vivo, duracion, dibujo, pesos, TEXTO } from './comun.js';

const fila = (a, b) => h('div', { className: 'fila' }, h('span', {}, a), h('b', {}, b));
const hora = (ms) => new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' }).format(ms);
const boton = (texto, onclick, clase = '') => h('button', { className: `boton ${clase}`, onclick }, texto);

function confirmacion(pregunta, si, hacer) {
  const caja = h('div', { className: 'confirmar', hidden: true }, h('b', {}, pregunta),
    boton('No', () => { caja.hidden = true; }), boton(si, hacer, 'oscuro'));
  return caja;
}

async function cargar(lavadoraId) {
  const [lavadora, alquileres, clientes, config] = await Promise.all(
    [obtener('lavadoras', lavadoraId), listar('alquileres'), listar('clientes'), obtener('config', 'config')]);
  const e = estadoLavadora(lavadora, alquileres, Date.now(), config);
  const cliente = clientes.find((c) => c.id === e.alquiler?.clienteId);
  const cabeza = h('div', { className: 'centro' }, h('span', { className: e.estado.replace(' ', '-') }, dibujo(e.estado, e.progreso)),
    h('b', {}, TEXTO[e.estado]));
  return { lavadora, clientes, config, cliente, cabeza, ...e };
}

export async function panel(navegar, { lavadoraId }) {
  const { lavadora, config, cliente, cabeza, estado, ms, alquiler: a } = await cargar(lavadoraId);
  const titulo = nombreDe(lavadora);
  if (!a) {
    const nombre = h('input', { value: lavadora.nombre ?? '', placeholder: `Lavadora ${lavadora.numero}`, autocomplete: 'off' });
    const marca = h('input', { value: lavadora.marca ?? '', autocomplete: 'off' });
    const kilos = h('input', { type: 'number', min: '1', inputMode: 'decimal', value: lavadora.kilos ?? '' });
    const aviso = h('p', { role: 'status' });
    return { titulo, subtitulo: 'Libre', contenido: [cabeza,
      h('label', {}, 'Nombre', nombre), h('label', {}, 'Marca', marca), h('label', {}, 'Kilos', kilos),
      h('button', { className: 'boton', onclick: async () => {
        await guardar('lavadoras', { ...lavadora, nombre: nombre.value.trim(), marca: marca.value.trim(), kilos: Number(kilos.value) || null });
        navegar('panel', { lavadoraId });
      } }, 'Guardar datos'), aviso,
      boton('Alquilar', () => navegar('nuevo', { lavadoraId }), 'oscuro')] };
  }
  const ahora = () => tiempoCobrable(a, Date.now(), config);
  const cortesia = () => {
    if (a.fin || a.pausas.length) return '';
    const falta = a.inicio + config.cortesiaMin * 60000 - Date.now();
    return falta > 0 ? `Cortesía: faltan ${reloj(falta)}` : '';
  };
  const cambiar = async (fn) => { await modificarAlquiler(a.id, (x) => fn(x, Date.now())); navegar('panel', { lavadoraId }); };
  const confirmar = h('div', { className: 'confirmar', hidden: true },
    h('b', {}, `¿Borrar ${duracion(ms)}? El contador vuelve a 0.`),
    boton('No', () => { confirmar.hidden = true; }), boton('Sí, borrar', () => cambiar(reiniciar), 'oscuro'));
  const anular = confirmacion('¿Cancelar este alquiler? Se borra y no suma en los totales.', 'Sí, cancelar', async () => {
    await cancelarAlquiler(a.id);
    navegar('inicio');
  });
  const cobrarAhora = async () => { await detener(a.id, Date.now()); navegar('cobro', { lavadoraId }); };
  return { titulo, subtitulo: cliente?.nombre ?? '', contenido: [cabeza,
    fila('Dirección', cliente?.direccion ?? ''), fila('Celular', cliente?.celular ?? ''), fila('Inicio', hora(a.inicio)),
    h('div', { className: 'centro' }, vivo('span', { className: 'total' }, () => reloj(ahora())), vivo('span', {}, cortesia)),
    h('div', { className: 'fila' }, h('span', {}, 'Valor'), vivo('b', {}, () => pesos(calcularCobro(ahora(), config)))),
    estado === 'en uso' && boton('❚❚ Pausar', () => cambiar(pausar)),
    estado === 'pausa' && boton('▶ Reanudar', () => cambiar(reanudar)),
    boton(estado === 'por cobrar' ? 'Cobrar' : 'Detener y cobrar', cobrarAhora, 'oscuro'),
    estado === 'pausa' && boton('↺ Empezar de cero', () => { confirmar.hidden = false; }),
    confirmar,
    boton('✎ Editar', () => navegar('editar', { lavadoraId })),
    boton('✕ Cancelar alquiler (fue un error)', () => { anular.hidden = false; anular.scrollIntoView({ block: 'nearest' }); }),
    anular] };
}

export async function cobro(navegar, { lavadoraId }) {
  const { config, cliente, alquiler: a } = await cargar(lavadoraId);
  if (!a) return panel(navegar, { lavadoraId });
  const ms = tiempoCobrable(a, a.fin ?? Date.now(), config);
  let forma = null;
  const formas = ['efectivo', 'transferencia'].map((f) => h('button', { className: 'opcion', onclick: (ev) => {
    forma = f;
    formas.forEach((b) => b.classList.toggle('elegida', b === ev.currentTarget));
    confirmar.disabled = false;
  } }, h('b', {}, f === 'efectivo' ? 'Efectivo' : 'Transferencia')));
  const confirmar = boton('Confirmar cobro', async () => {
    confirmar.disabled = true;
    const valor = Number(otro.value || elegido);
    if (!(valor > 0)) { aviso.textContent = 'Revisa el valor.'; confirmar.disabled = false; return; }
    await cobrar(a.id, forma, Date.now(), Math.round(valor));
    navegar('inicio');
  }, 'oscuro');
  confirmar.disabled = true;
  const total = h('span', { className: 'total' });
  const aviso = h('p', { className: 'aviso', role: 'alert' });
  const otro = h('input', { type: 'number', min: '1', inputMode: 'numeric', placeholder: 'Opcional' });
  let elegido;
  const elegir = (valor, chip) => {
    elegido = valor;
    total.textContent = pesos(valor);
    otro.value = '';
    chips.forEach((b) => b.classList.toggle('elegida', b === chip));
  };
  const chips = opcionesRedondeo(ms, config).map((o, i) => {
    const chip = h('button', { className: 'opcion', onclick: () => elegir(o.valor, chip) },
      h('b', {}, i === 0 ? 'Exacto' : duracion(o.ms)), h('span', {}, pesos(o.valor)));
    return chip;
  });
  elegir(opcionesRedondeo(ms, config)[0].valor, chips[0]);
  otro.oninput = () => {
    total.textContent = pesos(Math.round(Number(otro.value || elegido)));
    chips.forEach((b) => b.classList.toggle('elegida', !otro.value && b.firstChild.textContent === 'Exacto'));
    if (!otro.value) elegir(opcionesRedondeo(ms, config)[0].valor, chips[0]);
  };
  const seguir = async () => {
    await modificarAlquiler(a.id, (x) => (x.cobradoEn ? x : { ...x, fin: null }));
    navegar('panel', { lavadoraId });
  };
  return { titulo: 'Cobrar', subtitulo: cliente?.nombre ?? '', contenido: [
    fila('Inicio', hora(a.inicio)), fila('Fin', hora(a.fin)), fila('Tiempo cobrado (detenido)', reloj(ms)),
    h('div', { className: 'centro' }, h('span', {}, 'Total a pagar'), total),
    h('b', {}, 'Redondear'), h('div', { className: 'rejilla' }, chips), h('label', {}, 'Otro valor', otro), aviso,
    h('div', { className: 'rejilla' }, formas), confirmar,
    boton('El tiempo sigue corriendo (fue un error)', seguir)] };
}

// datetime-local usa la hora del celular, sin segundos
const aCampo = (ms) => (ms ? new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');

export async function editar(navegar, { lavadoraId, alquilerId, desde: origen = 'dia', fecha }) {
  const clientes = await listar('clientes');
  const a = alquilerId ? await obtener('alquileres', alquilerId) : (await cargar(lavadoraId)).alquiler;
  if (!a) return panel(navegar, { lavadoraId });
  const volver = () => (alquilerId ? navegar(origen, { fecha: fecha ?? diaDe(a.cobradoEn) }) : navegar('panel', { lavadoraId }));
  const borrar = confirmacion('¿Eliminar este cobro? Se resta de los totales y no se puede deshacer.', 'Sí, eliminar', async () => {
    await eliminarAlquiler(a.id);
    volver();
  });
  const cliente = h('select', {}, clientes.map((c) => h('option', { value: c.id }, `${c.nombre} · ${c.celular}`)));
  cliente.value = a.clienteId;
  const inicio = h('input', { type: 'datetime-local', value: aCampo(a.inicio) });
  const fin = h('input', { type: 'datetime-local', value: aCampo(a.fin) });
  // si no se tocó el campo, se conservan los segundos originales
  const leer = (campo, original) => (campo.value === aCampo(original) ? original : campo.value ? new Date(campo.value).getTime() : null);
  const aviso = h('p', { className: 'aviso', role: 'alert' });
  const cobrado = a.cobradoEn ? h('input', { type: 'number', min: '1', inputMode: 'numeric', value: a.valor }) : null;
  const guardar = async () => {
    const desde = leer(inicio, a.inicio);
    const hasta = leer(fin, a.fin);
    if (desde === null || desde > Date.now() || hasta > Date.now()) { aviso.textContent = 'Revisa las horas: no pueden estar vacías ni en el futuro.'; return; }
    try {
      const valor = cobrado && Number(cobrado.value) !== a.valor ? Math.round(Number(cobrado.value)) : undefined;
      if (valor !== undefined && !(valor > 0)) { aviso.textContent = 'Revisa el valor cobrado.'; return; }
      await editarAlquiler(a.id, { clienteId: cliente.value, inicio: desde, fin: hasta, valor });
      volver();
    } catch (e) { aviso.textContent = e.message; }
  };
  return { titulo: 'Editar', subtitulo: 'Corregir el alquiler', contenido: [
    h('label', {}, 'Cliente', cliente), h('label', {}, 'Hora de inicio', inicio), h('label', {}, 'Hora de fin (vacía si sigue en uso)', fin),
    cobrado && h('label', {}, 'Valor cobrado', cobrado),
    aviso, boton('Guardar cambios', guardar, 'oscuro'), boton('Volver sin guardar', volver),
    a.cobradoEn ? boton('🗑 Eliminar cobro', () => { borrar.hidden = false; borrar.scrollIntoView({ block: 'nearest' }); }) : null,
    borrar] };
}
