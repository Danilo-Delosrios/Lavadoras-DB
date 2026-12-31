import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esFestivo, puedeIniciar } from '../src/logica/horario.js';

const config = {
  horarioSemana: { desde: '07:00', hasta: '15:00' },
  horarioFinde: { desde: '07:00', hasta: '12:30' },
};
const f = (mes, dia, h = 0, m = 0, anio = 2027) => new Date(anio, mes - 1, dia, h, m);
const contar = (anio) => {
  let n = 0;
  for (let d = f(1, 1, 0, 0, anio); d.getFullYear() === anio; d.setDate(d.getDate() + 1)) {
    if (esFestivo(d)) n++;
  }
  return n;
};

test('festivos movidos, de Pascua y el 9 de julio', () => {
  for (const d of [f(1, 1), f(1, 11), f(3, 22), f(3, 25), f(3, 26), f(7, 12)]) {
    assert.equal(esFestivo(d), true, d.toDateString());
  }
  assert.equal(esFestivo(f(1, 12)), false);
});

// En 2025, San Pedro y Sagrado Corazón cayeron el mismo lunes (30 de junio)
test('2027 tiene 19 fechas festivas; 2025 tuvo 17', () => {
  assert.equal(contar(2027), 19);
  assert.equal(contar(2025), 17);
});

test('lunes a viernes de 7:00 a 3:00 p. m.', () => {
  assert.equal(puedeIniciar(f(1, 12, 6, 59), config), false);
  assert.equal(puedeIniciar(f(1, 12, 7, 0), config), true);
  assert.equal(puedeIniciar(f(1, 12, 14, 59), config), true);
  assert.equal(puedeIniciar(f(1, 12, 15, 0), config), false);
});

test('sábado, domingo y festivo hasta las 12:30', () => {
  for (const dia of [9, 10, 11]) {
    assert.equal(puedeIniciar(f(1, dia, 12, 29), config), true);
    assert.equal(puedeIniciar(f(1, dia, 12, 30), config), false);
  }
});

test('con el límite desactivado se puede iniciar a cualquier hora', () => {
  assert.equal(puedeIniciar(f(1, 12, 22, 0), { ...config, restringirHorario: false }), true);
  assert.equal(puedeIniciar(f(1, 12, 22, 0), { ...config, restringirHorario: true }), false);
});
