import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../api/client.js';
import { normalizeStudentPayload, validateStudent } from '../utils/validators.js';
import FeedbackBanner from './FeedbackBanner.jsx';

const EMPTY_FORM = {
  codigo: '',
  dni: '',
  nombres: '',
  apellidos: '',
  correo: '',
  carreraProfesional: '',
};

export default function StudentForm({ editingStudent, onSave, onCancelEdit }) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const codigoInputRef = useRef(null);

  const isEditing = Boolean(editingStudent);

  useEffect(() => {
    if (editingStudent) {
      setValues({
        codigo: editingStudent.codigo ?? '',
        dni: editingStudent.dni ?? '',
        nombres: editingStudent.nombres ?? '',
        apellidos: editingStudent.apellidos ?? '',
        correo: editingStudent.correo ?? '',
        carreraProfesional: editingStudent.carreraProfesional ?? '',
      });
      setFieldErrors({});
      setFormError(null);
      codigoInputRef.current?.focus();
    } else {
      setValues(EMPTY_FORM);
      setFieldErrors({});
      setFormError(null);
    }
  }, [editingStudent]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handleReset() {
    setValues(EMPTY_FORM);
    setFieldErrors({});
    setFormError(null);
    if (isEditing && onCancelEdit) {
      onCancelEdit();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError(null);

    const errors = validateStudent(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError({
        type: 'error',
        message: 'Revisa los campos indicados antes de guardar.',
      });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const payload = normalizeStudentPayload(values);
      await onSave(payload, editingStudent?.id ?? null);
      if (!isEditing) {
        setValues(EMPTY_FORM);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.isUnauthorized) {
          return;
        }
        if (error.fields && Object.keys(error.fields).length > 0) {
          setFieldErrors(error.fields);
        }
        setFormError({
          type: 'error',
          message: error.message,
        });
      } else {
        setFormError({
          type: 'error',
          message: 'No se pudo guardar el estudiante. Inténtalo nuevamente.',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="student-form-title">
      <header className="panel__header">
        <div>
          <h2 id="student-form-title" className="panel__title">
            {isEditing ? 'Editar estudiante' : 'Registrar estudiante'}
          </h2>
          <p className="panel__subtitle">
            {isEditing
              ? `Editando el registro de ${editingStudent.nombres} ${editingStudent.apellidos}.`
              : 'Completa todos los campos obligatorios para añadir un estudiante.'}
          </p>
        </div>
        {isEditing && (
          <span className="pill pill--accent" aria-live="polite">
            Modo edición
          </span>
        )}
      </header>

      <FeedbackBanner notice={formError} onDismiss={() => setFormError(null)} />

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="student-codigo" className="field__label">
              Código universitario
            </label>
            <input
              ref={codigoInputRef}
              id="student-codigo"
              name="codigo"
              type="text"
              className={`field__input ${fieldErrors.codigo ? 'is-invalid' : ''}`}
              value={values.codigo}
              onChange={handleChange}
              placeholder="Ej. 20261001"
              maxLength={30}
              required
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.codigo)}
              aria-describedby={fieldErrors.codigo ? 'error-codigo' : undefined}
            />
            {fieldErrors.codigo && (
              <p id="error-codigo" className="field__error" role="alert">
                {fieldErrors.codigo}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="student-dni" className="field__label">
              DNI
            </label>
            <input
              id="student-dni"
              name="dni"
              type="text"
              inputMode="numeric"
              className={`field__input ${fieldErrors.dni ? 'is-invalid' : ''}`}
              value={values.dni}
              onChange={handleChange}
              placeholder="Ej. 01234567"
              required
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.dni)}
              aria-describedby={fieldErrors.dni ? 'error-dni' : 'hint-dni'}
            />
            {fieldErrors.dni ? (
              <p id="error-dni" className="field__error" role="alert">
                {fieldErrors.dni}
              </p>
            ) : (
              <p id="hint-dni" className="field__hint">
                8 dígitos exactos (conserva ceros iniciales).
              </p>
            )}
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="student-nombres" className="field__label">
              Nombres
            </label>
            <input
              id="student-nombres"
              name="nombres"
              type="text"
              className={`field__input ${fieldErrors.nombres ? 'is-invalid' : ''}`}
              value={values.nombres}
              onChange={handleChange}
              placeholder="Ej. María"
              maxLength={100}
              required
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.nombres)}
              aria-describedby={fieldErrors.nombres ? 'error-nombres' : undefined}
            />
            {fieldErrors.nombres && (
              <p id="error-nombres" className="field__error" role="alert">
                {fieldErrors.nombres}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="student-apellidos" className="field__label">
              Apellidos
            </label>
            <input
              id="student-apellidos"
              name="apellidos"
              type="text"
              className={`field__input ${fieldErrors.apellidos ? 'is-invalid' : ''}`}
              value={values.apellidos}
              onChange={handleChange}
              placeholder="Ej. Torres Vega"
              maxLength={100}
              required
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.apellidos)}
              aria-describedby={fieldErrors.apellidos ? 'error-apellidos' : undefined}
            />
            {fieldErrors.apellidos && (
              <p id="error-apellidos" className="field__error" role="alert">
                {fieldErrors.apellidos}
              </p>
            )}
          </div>
        </div>

        <div className="field">
          <label htmlFor="student-correo" className="field__label">
            Correo electrónico
          </label>
          <input
            id="student-correo"
            name="correo"
            type="email"
            className={`field__input ${fieldErrors.correo ? 'is-invalid' : ''}`}
            value={values.correo}
            onChange={handleChange}
            placeholder="Ej. maria@example.com"
            maxLength={254}
            required
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.correo)}
            aria-describedby={fieldErrors.correo ? 'error-correo' : undefined}
          />
          {fieldErrors.correo && (
            <p id="error-correo" className="field__error" role="alert">
              {fieldErrors.correo}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="student-carrera" className="field__label">
            Carrera profesional
          </label>
          <input
            id="student-carrera"
            name="carreraProfesional"
            type="text"
            className={`field__input ${fieldErrors.carreraProfesional ? 'is-invalid' : ''}`}
            value={values.carreraProfesional}
            onChange={handleChange}
            placeholder="Ej. Ingeniería de Sistemas"
            maxLength={150}
            required
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.carreraProfesional)}
            aria-describedby={fieldErrors.carreraProfesional ? 'error-carrera' : undefined}
          />
          {fieldErrors.carreraProfesional && (
            <p id="error-carrera" className="field__error" role="alert">
              {fieldErrors.carreraProfesional}
            </p>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            {isSubmitting
              ? isEditing
                ? 'Guardando cambios...'
                : 'Registrando...'
              : isEditing
                ? 'Guardar cambios'
                : 'Registrar estudiante'}
          </button>

          {isEditing ? (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleReset}
              disabled={isSubmitting}
            >
              Cancelar edición
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={handleReset}
              disabled={isSubmitting}
            >
              Limpiar
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
