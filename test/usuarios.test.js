import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';

const maria = {
  nome: 'Maria',
  sobrenome: 'Silva',
  email: 'Maria.Silva@Exemplo.com',
  telefone: '+55 (11) 91234-5678',
};

let app;
beforeEach(async () => {
  app = await buildApp();
});
afterEach(async () => {
  await app.close();
});

const criar = (payload = maria) => app.inject({ method: 'POST', url: '/usuarios', payload });

test('cadastra um usuário e normaliza o e-mail', async () => {
  const res = await criar();
  assert.equal(res.statusCode, 201);
  const body = res.json();
  assert.equal(body.id, 1);
  assert.equal(body.email, 'maria.silva@exemplo.com');
  assert.equal(res.headers.location, '/usuarios/1');
  assert.ok(body.criadoEm);
});

test('rejeita campos ausentes, e-mail inválido, telefone inválido e campos extras', async () => {
  const casos = [
    { ...maria, nome: undefined },
    { ...maria, email: 'nao-e-email' },
    { ...maria, telefone: 'abc' },
    { ...maria, idade: 30 },
  ];
  for (const payload of casos) {
    const res = await criar(payload);
    assert.equal(res.statusCode, 400, JSON.stringify(payload));
  }
});

test('retorna 409 para e-mail duplicado (sem diferenciar maiúsculas)', async () => {
  await criar();
  const res = await criar({ ...maria, email: 'MARIA.SILVA@exemplo.com' });
  assert.equal(res.statusCode, 409);
});

test('lista, busca, atualiza e remove', async () => {
  await criar();
  await criar({ ...maria, nome: 'Ana', email: 'ana@exemplo.com' });

  const lista = await app.inject({ method: 'GET', url: '/usuarios' });
  assert.deepEqual(lista.json().map((u) => u.nome), ['Ana', 'Maria']);

  const busca = await app.inject({ method: 'GET', url: '/usuarios/1' });
  assert.equal(busca.statusCode, 200);
  assert.equal(busca.json().nome, 'Maria');

  const atualizado = await app.inject({
    method: 'PUT',
    url: '/usuarios/1',
    payload: { ...maria, telefone: '11 3333-4444' },
  });
  assert.equal(atualizado.statusCode, 200);
  assert.equal(atualizado.json().telefone, '11 3333-4444');

  const conflito = await app.inject({
    method: 'PUT',
    url: '/usuarios/1',
    payload: { ...maria, email: 'ana@exemplo.com' },
  });
  assert.equal(conflito.statusCode, 409);

  const remocao = await app.inject({ method: 'DELETE', url: '/usuarios/1' });
  assert.equal(remocao.statusCode, 204);

  const depois = await app.inject({ method: 'GET', url: '/usuarios/1' });
  assert.equal(depois.statusCode, 404);
});

test('retorna 404 para IDs inexistentes', async () => {
  for (const method of ['GET', 'PUT', 'DELETE']) {
    const res = await app.inject({ method, url: '/usuarios/999', payload: method === 'PUT' ? maria : undefined });
    assert.equal(res.statusCode, 404, method);
  }
});

test('expõe a especificação OpenAPI com as rotas de usuários', async () => {
  const res = await app.inject({ method: 'GET', url: '/docs/json' });
  assert.equal(res.statusCode, 200);
  const spec = res.json();
  assert.equal(spec.openapi, '3.1.0');
  assert.ok(spec.paths['/usuarios/']);
  assert.ok(spec.paths['/usuarios/{id}']);
  assert.ok(spec.components.schemas.Usuario);
});
