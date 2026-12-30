import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularCobro } from '../src/logica/cobro.js';
import { tiempoCobrable, pausar, reanudar, reiniciar } from '../src/logica/alquiler.js';

const config = { valorHora: 4000, minimoHoras: 2, cortesiaMin: 5 };
const min = (n) => n * 60000;
const nuevo = () => ({ inicio: 0, fin: null, pausas: [] });

test('cobro: mínimo, proporcional y redondeo', () => {
  for (const [m, valor] of [[0, 8000], [120, 8000], [140, 9300], [150, 10000]]) {
    assert.equal(calcularCobro(min(m), config), valor, `${m} min`);
  }
});

test('la cortesía descuenta 5 minutos y nunca da negativo', () => {
  assert.equal(tiempoCobrable(nuevo(), min(65), config), min(60));
  assert.equal(tiempoCobrable(nuevo(), min(3), config), 0);
});

test('30 minutos en pausa no cuentan', () => {
  const a = reanudar(pausar(nuevo(), min(60)), min(90));
  assert.equal(tiempoCobrable(a, min(125), config), min(90));
});

test('mientras está en pausa el tiempo no avanza', () => {
  const a = pausar(nuevo(), min(60));
  assert.equal(tiempoCobrable(a, min(200), config), min(55));
});

test('tocar dos veces pausar no crea otra pausa', () => {
  const a = pausar(nuevo(), min(10));
  assert.equal(pausar(a, min(20)).pausas.length, 1);
});

test('empezar de cero deja 0 y en pausa', () => {
  const a = reiniciar(pausar(nuevo(), min(60)), min(70));
  assert.equal(tiempoCobrable(a, min(100), config), 0);
  assert.equal(a.pausas.at(-1).hasta, null);
});

test('empezar de cero solo funciona en pausa', () => {
  const a = nuevo();
  assert.deepEqual(reiniciar(a, min(60)), a);
});

test('con hora de fin, el tiempo queda fijo', () => {
  assert.equal(tiempoCobrable({ ...nuevo(), fin: min(125) }, min(999), config), min(120));
});
