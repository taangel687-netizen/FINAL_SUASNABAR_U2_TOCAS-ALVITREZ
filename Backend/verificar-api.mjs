import assert from 'node:assert/strict';
import { randomInt, randomUUID } from 'node:crypto';

const api = process.env.API_URL ?? 'http://localhost:8080';
const credentials = {
  usuario: `demo-${randomUUID()}`,
  clave: randomUUID(),
};
const student = {
  codigo: `PRUEBA-${randomUUID().slice(0, 12)}`,
  dni: String(randomInt(10000000)).padStart(8, '0'),
  nombres: 'María',
  apellidos: 'Torres Vega',
  correo: 'maria@example.com',
  carreraProfesional: 'Ingeniería de Sistemas',
};

async function request(method, path, status, { body, token } = {}) {
  const headers = { Origin: 'http://localhost:5173' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${api}${path}`, {
    method,
    headers,
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  const content = await response.text();
  assert.equal(response.status, status, `${method} ${path}: ${content}`);
  if (content && response.headers.get('content-type')?.includes('application/json')) {
    return JSON.parse(content);
  }
}

const preflight = await fetch(`${api}/students`, {
  method: 'OPTIONS',
  headers: {
    Origin: 'http://localhost:5173',
    'Access-Control-Request-Method': 'PUT',
    'Access-Control-Request-Headers': 'authorization,content-type',
  },
  signal: AbortSignal.timeout(10000),
});
assert.equal(preflight.status, 200);
assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://localhost:5173');

await request('GET', '/students', 401);
await request('GET', '/students', 401, { token: 'token-invalido' });
const account = await request('POST', '/register', 201, { body: credentials });
assert.deepEqual(account, { usuario: credentials.usuario });
await request('POST', '/register', 409, { body: credentials });
await request('POST', '/login', 401, { body: { ...credentials, clave: 'clave-incorrecta' } });
const { token } = await request('POST', '/login', 200, { body: credentials });
assert.equal(token.split('.').length, 3);
console.log('OK · CORS, registro, login y protección con JWT');

const invalid = await request('POST', '/students', 400, {
  token,
  body: { ...student, dni: '123' },
});
assert.equal(invalid.campos.dni, 'El DNI debe tener 8 dígitos.');
const invalidEmail = await request('POST', '/students', 400, {
  token,
  body: { ...student, correo: 'no-es-un-correo' },
});
assert.equal(invalidEmail.campos.correo, 'Ingresa un correo electrónico válido.');
const invalidAccount = await request('POST', '/register', 400, {
  body: { usuario: credentials.usuario, clave: 'corta' },
});
assert.equal(invalidAccount.campos.clave, 'La contraseña debe tener entre 8 y 72 caracteres.');

const created = await request('POST', '/students', 201, { token, body: student });
const path = `/students/${created.id}`;

try {
  assert.deepEqual(created, { id: created.id, ...student });
  await request('POST', '/students', 409, { token, body: student });

  const before = await request('GET', '/students', 200, { token });
  assert.deepEqual(before.find(row => row.id === created.id), created);

  const edited = { ...student, carreraProfesional: 'Ingeniería Informática' };
  const updated = await request('PUT', path, 200, { token, body: edited });
  assert.deepEqual(updated, { id: created.id, ...edited });

  const after = await request('GET', '/students', 200, { token });
  assert.deepEqual(after.find(row => row.id === created.id), updated);
} finally {
  await request('DELETE', path, 204, { token });
}

const remaining = await request('GET', '/students', 200, { token });
assert.ok(!remaining.some(row => row.id === created.id));
await request('PUT', path, 404, { token, body: student });
await request('DELETE', path, 404, { token });

console.log('OK · CRUD, validaciones, duplicados y estudiante inexistente');

