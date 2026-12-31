import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reloj, nombreDe } from '../src/logica/formato.js';
import { crearPDF } from '../src/logica/pdf.js';

test('reloj con segundos', () => {
  assert.equal(reloj(0), '0:00:00');
  assert.equal(reloj(3909000), '1:05:09');
});

test('nombre propio de la lavadora, o su número', () => {
  assert.equal(nombreDe({ numero: 2, nombre: 'La azul' }), 'La azul');
  assert.equal(nombreDe({ numero: 2, nombre: '' }), 'Lavadora 2');
});

test('el PDF pagina y conserva tildes y paréntesis', () => {
  const pdf = Buffer.from(crearPDF(['Señora Peña (casa)', ...Array(60).fill('x')])).toString('latin1');
  assert.ok(pdf.startsWith('%PDF-1.4'));
  assert.ok(pdf.includes('(Señora Peña \\(casa\\))'));
  assert.ok(pdf.includes('/Count 2'));
});
