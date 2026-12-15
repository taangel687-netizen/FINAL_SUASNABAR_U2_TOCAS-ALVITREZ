import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';

function createFakeJwt(sub = 'demo.uncp') {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ iss: 'registro-estudiantes', sub }));
  return `${header}.${payload}.firma_simulada`;
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function emptyResponse(status) {
  return new Response(null, { status });
}

describe('Aplicación Registro de Estudiantes', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('permite registrar una cuenta nueva y pasar a iniciar sesión', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse({ usuario: 'demo.uncp' }, 201)
    );

    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Crear cuenta' }));
    await user.type(screen.getByLabelText('Usuario'), 'demo.uncp');
    await user.type(screen.getByLabelText('Contraseña'), 'Ejemplo123');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(
      await screen.findByText(/Cuenta creada para demo\.uncp\. Ahora puedes iniciar sesión\./i)
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Iniciar sesión' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByLabelText('Usuario')).toHaveValue('demo.uncp');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/register');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ usuario: 'demo.uncp', clave: 'Ejemplo123' });
  });

  it('muestra error en login incorrecto (401) y mantiene visible el formulario', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse({ mensaje: 'Usuario o contraseña incorrectos.' }, 401)
    );

    render(<App />);

    await user.type(screen.getByLabelText('Usuario'), 'demo.uncp');
    await user.type(screen.getByLabelText('Contraseña'), 'ClaveErronea1');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Usuario o contraseña incorrectos.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeInTheDocument();
    expect(window.localStorage.getItem('registro_estudiantes_jwt')).toBeNull();
  });

  it('ejecuta el flujo completo de login, crear, editar, eliminar y cerrar sesión', async () => {
    const user = userEvent.setup();
    const token = createFakeJwt('demo.uncp');
    let db = [];
    let nextId = 1;

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init = {}) => {
      const path = new URL(url).pathname;
      const method = init.method || 'GET';

      if (path === '/login' && method === 'POST') {
        return jsonResponse({ token }, 200);
      }

      expect(init.headers?.Authorization).toBe(`Bearer ${token}`);

      if (path === '/students' && method === 'GET') {
        return jsonResponse(db, 200);
      }

      if (path === '/students' && method === 'POST') {
        const body = JSON.parse(init.body);
        expect(body.id).toBeUndefined();
        const created = { id: nextId++, ...body };
        db = [...db, created];
        return jsonResponse(created, 201);
      }

      if (path.startsWith('/students/') && method === 'PUT') {
        const id = Number(path.split('/').pop());
        const body = JSON.parse(init.body);
        const updated = { id, ...body };
        db = db.map((item) => (item.id === id ? updated : item));
        return jsonResponse(updated, 200);
      }

      if (path.startsWith('/students/') && method === 'DELETE') {
        const id = Number(path.split('/').pop());
        db = db.filter((item) => item.id !== id);
        return emptyResponse(204);
      }

      return emptyResponse(404);
    });

    render(<App />);

    // Login
    await user.type(screen.getByLabelText('Usuario'), 'demo.uncp');
    await user.type(screen.getByLabelText('Contraseña'), 'Ejemplo123');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Aún no hay estudiantes registrados')).toBeInTheDocument();
    expect(window.localStorage.getItem('registro_estudiantes_jwt')).toBe(token);
    expect(screen.getByText('demo.uncp')).toBeInTheDocument();

    // Crear estudiante conservando cero inicial en DNI
    await user.type(screen.getByLabelText('Código universitario'), '20261001');
    await user.type(screen.getByLabelText('DNI'), '01234567');
    await user.type(screen.getByLabelText('Nombres'), 'María');
    await user.type(screen.getByLabelText('Apellidos'), 'Torres Vega');
    await user.type(screen.getByLabelText('Correo electrónico'), 'maria@example.com');
    await user.type(screen.getByLabelText('Carrera profesional'), 'Ingeniería de Sistemas');
    await user.click(screen.getByRole('button', { name: 'Registrar estudiante' }));

    expect(
      await screen.findByText('Estudiante María Torres Vega registrado correctamente.')
    ).toBeInTheDocument();
    expect(screen.getByText('01234567')).toBeInTheDocument();
    expect(screen.getByText('20261001')).toBeInTheDocument();

    // Editar estudiante
    await user.click(screen.getByRole('button', { name: 'Editar a María Torres Vega' }));
    const carreraInput = screen.getByLabelText('Carrera profesional');
    await user.clear(carreraInput);
    await user.type(carreraInput, 'Ingeniería de Software');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(
      await screen.findByText('Estudiante María Torres Vega actualizado correctamente.')
    ).toBeInTheDocument();
    expect(screen.getByText('Ingeniería de Software')).toBeInTheDocument();

    // Eliminar con confirmación y respuesta 204 sin JSON
    await user.click(screen.getByRole('button', { name: 'Eliminar a María Torres Vega' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/¿Eliminar estudiante\?/i)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Sí, eliminar' }));

    expect(
      await screen.findByText('Estudiante María Torres Vega eliminado correctamente.')
    ).toBeInTheDocument();
    expect(await screen.findByText('Aún no hay estudiantes registrados')).toBeInTheDocument();

    // Cerrar sesión
    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(await screen.findByText('Sesión cerrada correctamente.')).toBeInTheDocument();
    expect(window.localStorage.getItem('registro_estudiantes_jwt')).toBeNull();
    expect(fetchMock).toHaveBeenCalled();
  });

  it('valida DNI inválido y muestra conflicto 409 de código o DNI duplicado', async () => {
    const user = userEvent.setup();
    const token = createFakeJwt('demo.uncp');
    window.localStorage.setItem('registro_estudiantes_jwt', token);

    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse([], 200))
      .mockResolvedValueOnce(
        jsonResponse({ mensaje: 'El código, DNI o usuario ya está registrado.' }, 409)
      );

    render(<App />);
    expect(await screen.findByText('Aún no hay estudiantes registrados')).toBeInTheDocument();

    // Prueba DNI inválido (menos de 8 dígitos)
    await user.type(screen.getByLabelText('Código universitario'), '20261001');
    await user.type(screen.getByLabelText('DNI'), '1234');
    await user.type(screen.getByLabelText('Nombres'), 'María');
    await user.type(screen.getByLabelText('Apellidos'), 'Torres Vega');
    await user.type(screen.getByLabelText('Correo electrónico'), 'maria@example.com');
    await user.type(screen.getByLabelText('Carrera profesional'), 'Ingeniería de Sistemas');
    await user.click(screen.getByRole('button', { name: 'Registrar estudiante' }));

    expect(
      await screen.findByText('Debe tener exactamente 8 dígitos numéricos.')
    ).toBeInTheDocument();

    // Corrige DNI y recibe 409 del backend
    const dniInput = screen.getByLabelText('DNI');
    await user.clear(dniInput);
    await user.type(dniInput, '01234567');
    await user.click(screen.getByRole('button', { name: 'Registrar estudiante' }));

    expect(
      await screen.findByText('El código, DNI o usuario ya está registrado.')
    ).toBeInTheDocument();
  });

  it('restaura la sesión al recargar y elimina el token si una ruta protegida responde 401 sin JSON', async () => {
    window.localStorage.setItem('registro_estudiantes_jwt', 'token-invalido');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(emptyResponse(401));

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText(/Tu sesión expiró o el token no es válido/i)
      ).toBeInTheDocument();
    });
    expect(window.localStorage.getItem('registro_estudiantes_jwt')).toBeNull();
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeInTheDocument();
  });

  it('maneja errores de red al cargar estudiantes', async () => {
    window.localStorage.setItem('registro_estudiantes_jwt', createFakeJwt('demo.uncp'));
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));

    render(<App />);

    expect(await screen.findByText('No se pudo cargar la lista')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});
