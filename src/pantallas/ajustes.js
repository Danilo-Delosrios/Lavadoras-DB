import { listar, obtener, guardar } from '../datos/db.js';
import { importar } from '../datos/copia.js';
import { nombreDe } from '../logica/formato.js';
import { h } from './comun.js';

const campo = (texto, value, type = 'number') => {
  const input = h('input', { value: value ?? '', type });
  return [h('label', {}, texto, input), input];
};
const seccion = (titulo, ...hijos) => h('details', {}, h('summary', {}, titulo), h('div', { className: 'lista' }, hijos));
const boton = (texto, onclick, clase = '') => h('button', { className: `boton ${clase}`, onclick }, texto);

export async function ajustes(navegar) {
  const [lavadoras, alquileres, config] = await Promise.all([listar('lavadoras'), listar('alquileres'), obtener('config', 'config')]);
  const aviso = h('p', { className: 'aviso estado', role: 'alert' });
  const listo = () => { aviso.textContent = 'Guardado.'; };

  const activas = lavadoras.filter((l) => l.activa).sort((a, b) => a.numero - b.numero);
  const tarjetas = activas.map((l) => {
    const [nombreEl, nombre] = campo('Nombre', l.nombre, 'text');
    const [marcaEl, marca] = campo('Marca', l.marca, 'text');
    const [kilosEl, kilos] = campo('Kilos', l.kilos);
    return h('fieldset', {}, h('legend', {}, nombreDe(l)), nombreEl, marcaEl, kilosEl,
      boton('Guardar', async () => { await guardar('lavadoras', { ...l, nombre: nombre.value.trim(), marca: marca.value.trim(), kilos: Number(kilos.value) || null }); listo(); }),
      boton('Quitar', async () => {
        if (alquileres.some((a) => a.lavadoraId === l.id && !a.cobradoEn)) { aviso.textContent = 'Está alquilada: cobra primero.'; return; }
        await guardar('lavadoras', { ...l, activa: false });
        navegar('ajustes');
      }));
  });
  const agregar = boton('+ Agregar lavadora', async () => {
    agregar.disabled = true;
    const numero = Math.max(0, ...lavadoras.map((l) => l.numero)) + 1;
    await guardar('lavadoras', { id: `lav-${numero}`, numero, marca: '', kilos: null, activa: true });
    navegar('ajustes');
  });

  const [valorEl, valor] = campo('Valor por hora', config.valorHora);
  const [minimoEl, minimo] = campo('Mínimo de horas', config.minimoHoras);
  const [cortesiaEl, cortesia] = campo('Minutos de cortesía', config.cortesiaMin);
  const cobro = async () => {
    const [v, m, c] = [valor, minimo, cortesia].map((i) => (i.value === '' ? NaN : Number(i.value)));
    if (!(v > 0 && m >= 0 && c >= 0)) { aviso.textContent = 'Revisa los valores del cobro.'; return; }
    Object.assign(config, { valorHora: v, minimoHoras: m, cortesiaMin: c });
    await guardar('config', config);
    listo();
  };

  const horas = [['horarioSemana', 'Lunes a viernes'], ['horarioFinde', 'Fin de semana y festivos']].map(([k, texto]) => {
    const [desdeEl, desde] = campo(`${texto}: desde`, config[k].desde, 'time');
    const [hastaEl, hasta] = campo(`${texto}: hasta`, config[k].hasta, 'time');
    return { k, desde, hasta, els: [desdeEl, hastaEl] };
  });
  const horario = async () => {
    if (horas.some((x) => !x.desde.value || !x.hasta.value || x.desde.value >= x.hasta.value)) { aviso.textContent = 'La hora final debe ser posterior a la inicial.'; return; }
    for (const x of horas) config[x.k] = { desde: x.desde.value, hasta: x.hasta.value };
    await guardar('config', config);
    listo();
  };

  const archivo = h('input', { type: 'file', accept: '.json,application/json', ariaLabel: 'Archivo de copia' });
  const confirmar = h('div', { className: 'confirmar', hidden: true },
    h('b', {}, 'Se reemplazan TODOS los datos actuales por los de la copia.'),
    boton('Cancelar', () => { archivo.value = ''; confirmar.hidden = true; }),
    boton('Sí, restaurar', async () => {
      confirmar.hidden = true;
      try { await importar(await archivo.files[0].text()); aviso.textContent = 'Copia restaurada.'; setTimeout(() => navegar('inicio'), 1500); }
      catch (e) { aviso.textContent = e.message; }
    }, 'oscuro'));
  archivo.onchange = () => { confirmar.hidden = !archivo.files.length; };

  const limite = h('input', { type: 'checkbox', checked: config.restringirHorario !== false });
  limite.onchange = async () => {
    config.restringirHorario = limite.checked;
    await guardar('config', config);
    aviso.textContent = limite.checked ? 'Límite de horario activado.' : 'Límite desactivado: se puede alquilar a cualquier hora.';
  };
  return { titulo: 'Ajustes', subtitulo: 'Todo en su lugar', contenido: [aviso,
    seccion('Lavadoras', tarjetas, agregar),
    seccion('Cobro', valorEl, minimoEl, cortesiaEl, boton('Guardar cobro', cobro, 'oscuro')),
    seccion('Horario', h('label', { className: 'interruptor' }, 'Alquilar solo en el horario', limite), horas.flatMap((x) => x.els), boton('Guardar horario', horario, 'oscuro')),
    boton('Ver una copia (no cambia tus datos)', () => navegar('copia')),
    seccion('Restaurar copia', archivo, confirmar)] };
}
