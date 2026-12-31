import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estadoLavadora } from '../src/logica/alquiler.js';

const config = { cortesiaMin: 5, minimoHoras: 2 };
const lav = { id: 'lav-1' };
const base = { lavadoraId: 'lav-1', inicio: 0, fin: null, pausas: [], cobradoEn: null };
const min = (n) => n * 60000;
const ver = (a, t) => estadoLavadora(lav, a, t, config);

test('libre, en uso y en pausa', () => {
  assert.equal(ver([], 0).estado, 'libre');
  assert.equal(ver([{ ...base, cobradoEn: 1 }], 0).estado, 'libre');
  assert.equal(ver([base], min(10)).estado, 'en uso');
  assert.equal(ver([{ ...base, pausas: [{ desde: min(1), hasta: null }] }], min(10)).estado, 'pausa');
});

test('60 minutos cobrables dan progreso 50 y nunca pasa de 100', () => {
  assert.equal(ver([base], min(65)).progreso, 50);
  assert.equal(ver([base], min(600)).progreso, 100);
});
