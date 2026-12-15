export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, fields = {}, isNetworkError = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
    this.isNetworkError = isNetworkError;
    this.isUnauthorized = status === 401;
    this.isConflict = status === 409;
    this.isNotFound = status === 404;
  }
}

async function parseResponseBody(response) {
  if (response.status === 204 || response.status === 205) {
    return null;
  }

  const text = await response.text();
  if (!text || !text.trim()) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return { rawText: text };
  }
}

function defaultMessageForStatus(status, isProtected) {
  switch (status) {
    case 400:
      return 'Revisa los campos indicados.';
    case 401:
      return isProtected
        ? 'Tu sesión expiró o el token no es válido. Inicia sesión nuevamente.'
        : 'Usuario o contraseña incorrectos.';
    case 403:
      return 'No tienes permisos para realizar esta operación.';
    case 404:
      return 'El estudiante solicitado no existe o ya fue eliminado.';
    case 409:
      return 'El código, DNI o usuario ya está registrado.';
    default:
      if (status >= 500) {
        return 'Ocurrió un error interno en el servidor. Inténtalo nuevamente.';
      }
      return `No se pudo completar la solicitud (código ${status}).`;
  }
}

async function request(path, { method = 'GET', body, token, isProtected = false } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'No se pudo conectar con la API. Verifica que el backend esté activo en ' + API_BASE_URL + '.',
      { status: 0, isNetworkError: true }
    );
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    const serverMessage =
      data && typeof data === 'object' && typeof data.mensaje === 'string' && data.mensaje.trim()
        ? data.mensaje.trim()
        : null;

    const fields =
      data && typeof data === 'object' && data.campos && typeof data.campos === 'object'
        ? data.campos
        : {};

    throw new ApiError(serverMessage || defaultMessageForStatus(response.status, isProtected), {
      status: response.status,
      fields,
    });
  }

  return data;
}

export function registerAccount({ usuario, clave }) {
  return request('/register', {
    method: 'POST',
    body: { usuario: usuario.trim(), clave },
  });
}

export function loginAccount({ usuario, clave }) {
  return request('/login', {
    method: 'POST',
    body: { usuario: usuario.trim(), clave },
  });
}

export function fetchStudents(token) {
  return request('/students', {
    method: 'GET',
    token,
    isProtected: true,
  });
}

export function createStudent(token, student) {
  return request('/students', {
    method: 'POST',
    body: student,
    token,
    isProtected: true,
  });
}

export function updateStudent(token, id, student) {
  return request(`/students/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: student,
    token,
    isProtected: true,
  });
}

export function deleteStudent(token, id) {
  return request(`/students/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
    isProtected: true,
  });
}
