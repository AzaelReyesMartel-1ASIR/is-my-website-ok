const test = require('node:test');
const assert = require('node:assert');
const { comprobar } = require('../src/comprobar');

test('rechaza localhost', async () => {
  const r = await comprobar('http://localhost');
  assert.equal(r.ok, false);
});

test('rechaza IP privada', async () => {
  const r = await comprobar('http://192.168.1.1');
  assert.equal(r.ok, false);
});

test('rechaza puerto raro', async () => {
  const r = await comprobar('https://example.com:8080');
  assert.equal(r.ok, false);
});

test('rechaza credenciales', async () => {
  const r = await comprobar('https://user:pass@example.com');
  assert.equal(r.ok, false);
});