import { useState } from 'react';
import { ApiError, loginAccount, registerAccount } from '../api/client.js';
import { validateCredentials } from '../utils/validators.js';
import FeedbackBanner from './FeedbackBanner.jsx';

export default function AuthView({ sessionNotice, onClearSessionNotice, onLoginSuccess }) {
  const [mode, setMode] = useState('login');
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formNotice, setFormNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === 'register';

  function switchMode(nextMode) {
    if (isSubmitting || nextMode === mode) {
      return;
    }
    setMode(nextMode);
    setFieldErrors({});
    setFormNotice(null);
    if (onClearSessionNotice) {
      onClearSessionNotice();
    }
  }

  function handleFieldChange(field, value) {
    if (field === 'usuario') {
      setUsuario(value);
    } else {
      setClave(value);
    }

    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormNotice(null);
    if (onClearSessionNotice) {
      onClearSessionNotice();
    }

    const errors = validateCredentials({ usuario, clave });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormNotice({
        type: 'error',
        message: 'Revisa los campos indicados antes de continuar.',
      });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      if (isRegister) {
        const result = await registerAccount({ usuario, clave });
        const createdUser = result?.usuario || usuario.trim().toLowerCase();
        setUsuario(createdUser);
        setClave('');
        setMode('login');
        setFormNotice({
          type: 'success',
          message: `Cuenta creada para ${createdUser}. Ahora puedes iniciar sesión.`,
        });
      } else {
        const result = await loginAccount({ usuario, clave });
        if (!result?.token || typeof result.token !== 'string') {
          throw new ApiError('La respuesta del servidor no incluyó un token válido.', {
            status: 500,
          });
        }
        onLoginSuccess(result.token, usuario.trim().toLowerCase());
      }
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fields && Object.keys(error.fields).length > 0) {
          setFieldErrors(error.fields);
        }
        setFormNotice({
          type: 'error',
          message:
            !isRegister && error.isUnauthorized
              ? error.message || 'Usuario o contraseña incorrectos.'
              : error.message,
        });
      } else {
        setFormNotice({
          type: 'error',
          message: 'Ocurrió un error inesperado al procesar la solicitud.',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const activeNotice = formNotice || sessionNotice;

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-heading">
        <header className="auth-card__header">
          <span className="brand-badge">UNCP · IX Semestre</span>
          <h1 id="auth-heading" className="auth-card__title">
            Registro de Estudiantes
          </h1>
          <p className="auth-card__subtitle">
            {isRegister
              ? 'Crea una cuenta nueva para administrar el padrón de estudiantes.'
              : 'Inicia sesión con tu cuenta para consultar y gestionar estudiantes.'}
          </p>
        </header>

        <div className="auth-tabs" role="tablist" aria-label="Modo de acceso">
          <button
            type="button"
            role="tab"
            id="tab-login"
            aria-selected={!isRegister}
            className={`auth-tabs__btn ${!isRegister ? 'is-active' : ''}`}
            onClick={() => switchMode('login')}
            disabled={isSubmitting}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            id="tab-register"
            aria-selected={isRegister}
            className={`auth-tabs__btn ${isRegister ? 'is-active' : ''}`}
            onClick={() => switchMode('register')}
            disabled={isSubmitting}
          >
            Crear cuenta
          </button>
        </div>

        <FeedbackBanner
          notice={activeNotice}
          onDismiss={() => {
            setFormNotice(null);
            if (onClearSessionNotice) {
              onClearSessionNotice();
            }
          }}
        />

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="auth-usuario" className="field__label">
              Usuario
            </label>
            <input
              id="auth-usuario"
              name="usuario"
              type="text"
              className={`field__input ${fieldErrors.usuario ? 'is-invalid' : ''}`}
              value={usuario}
              onChange={(event) => handleFieldChange('usuario', event.target.value)}
              placeholder="Ej. demo.uncp"
              autoComplete="username"
              maxLength={120}
              required
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.usuario)}
              aria-describedby={
                fieldErrors.usuario ? 'auth-usuario-error' : 'auth-usuario-hint'
              }
            />
            {fieldErrors.usuario ? (
              <p id="auth-usuario-error" className="field__error" role="alert">
                {fieldErrors.usuario}
              </p>
            ) : (
              <p id="auth-usuario-hint" className="field__hint">
                De 3 a 120 caracteres: letras sin tildes, números o . _ @ + -
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="auth-clave" className="field__label">
              Contraseña
            </label>
            <div className="password-group">
              <input
                id="auth-clave"
                name="clave"
                type={showPassword ? 'text' : 'password'}
                className={`field__input ${fieldErrors.clave ? 'is-invalid' : ''}`}
                value={clave}
                onChange={(event) => handleFieldChange('clave', event.target.value)}
                placeholder="Mínimo 8 caracteres"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.clave)}
                aria-describedby={fieldErrors.clave ? 'auth-clave-error' : 'auth-clave-hint'}
              />
              <button
                type="button"
                className="password-group__toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isSubmitting}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            {fieldErrors.clave ? (
              <p id="auth-clave-error" className="field__error" role="alert">
                {fieldErrors.clave}
              </p>
            ) : (
              <p id="auth-clave-hint" className="field__hint">
                Entre 8 caracteres y 72 bytes UTF-8.
              </p>
            )}
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={isSubmitting}>
            {isSubmitting
              ? isRegister
                ? 'Creando cuenta...'
                : 'Iniciando sesión...'
              : isRegister
                ? 'Crear cuenta'
                : 'Ingresar'}
          </button>
        </form>

        <footer className="auth-card__footer">
          {isRegister ? (
            <p>
              ¿Ya tienes una cuenta?{' '}
              <button
                type="button"
                className="link-button"
                onClick={() => switchMode('login')}
                disabled={isSubmitting}
              >
                Inicia sesión aquí
              </button>
            </p>
          ) : (
            <p>
              ¿Aún no tienes cuenta?{' '}
              <button
                type="button"
                className="link-button"
                onClick={() => switchMode('register')}
                disabled={isSubmitting}
              >
                Regístrate para la demostración
              </button>
            </p>
          )}
        </footer>
      </section>
    </main>
  );
}
