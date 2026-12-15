import { useMemo, useState } from 'react';

export default function StudentTable({
  students,
  isLoading,
  loadError,
  editingId,
  deletingId,
  onEdit,
  onRequestDelete,
  onReload,
}) {
  const [query, setQuery] = useState('');

  const filteredStudents = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) {
      return students;
    }

    return students.filter((student) =>
      [
        student.codigo,
        student.dni,
        student.apellidos,
        student.nombres,
        student.correo,
        student.carreraProfesional,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(term))
    );
  }, [students, query]);

  const totalCount = students.length;
  const visibleCount = filteredStudents.length;

  return (
    <section className="panel" aria-labelledby="students-list-title" aria-busy={isLoading}>
      <header className="panel__header panel__header--wrap">
        <div>
          <div className="panel__title-row">
            <h2 id="students-list-title" className="panel__title">
              Estudiantes registrados
            </h2>
            <span className="pill" aria-live="polite">
              {totalCount === 1 ? '1 registro' : `${totalCount} registros`}
            </span>
          </div>
          <p className="panel__subtitle">
            Consulta, edita o elimina registros guardados en el sistema.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={onReload}
          disabled={isLoading}
        >
          {isLoading ? 'Actualizando...' : 'Actualizar lista'}
        </button>
      </header>

      {totalCount > 0 && (
        <div className="table-toolbar">
          <label htmlFor="student-search" className="sr-only">
            Buscar estudiante por código, DNI, nombre, correo o carrera
          </label>
          <input
            id="student-search"
            type="search"
            className="field__input table-toolbar__search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por código, DNI, apellidos, nombres o carrera..."
          />
          {query.trim() && (
            <span className="table-toolbar__count" aria-live="polite">
              Mostrando {visibleCount} de {totalCount}
            </span>
          )}
        </div>
      )}

      {isLoading && totalCount === 0 ? (
        <div className="state-box" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p className="state-box__title">Cargando estudiantes...</p>
          <p className="state-box__desc">Consultando los registros del servidor.</p>
        </div>
      ) : loadError && totalCount === 0 ? (
        <div className="state-box state-box--error" role="alert">
          <p className="state-box__title">No se pudo cargar la lista</p>
          <p className="state-box__desc">{loadError}</p>
          <button type="button" className="btn btn--primary btn--sm" onClick={onReload}>
            Reintentar
          </button>
        </div>
      ) : totalCount === 0 ? (
        <div className="state-box" role="status">
          <p className="state-box__title">Aún no hay estudiantes registrados</p>
          <p className="state-box__desc">
            Completa el formulario para agregar el primer estudiante al padrón.
          </p>
        </div>
      ) : visibleCount === 0 ? (
        <div className="state-box" role="status">
          <p className="state-box__title">Sin resultados para «{query.trim()}»</p>
          <p className="state-box__desc">Prueba con otro término o limpia el filtro de búsqueda.</p>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => setQuery('')}
          >
            Limpiar búsqueda
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="students-table">
            <caption className="sr-only">Tabla de estudiantes registrados</caption>
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">DNI</th>
                <th scope="col">Apellidos</th>
                <th scope="col">Nombres</th>
                <th scope="col">Correo</th>
                <th scope="col">Carrera profesional</th>
                <th scope="col" className="col-actions">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const isRowEditing = editingId === student.id;
                const isRowDeleting = deletingId === student.id;
                const fullName = `${student.nombres} ${student.apellidos}`;

                return (
                  <tr key={student.id} className={isRowEditing ? 'is-editing' : ''}>
                    <td data-label="Código">
                      <code className="mono-chip">{student.codigo}</code>
                    </td>
                    <td data-label="DNI">
                      <code className="mono-chip">{student.dni}</code>
                    </td>
                    <td data-label="Apellidos" className="cell-strong">
                      {student.apellidos}
                    </td>
                    <td data-label="Nombres">{student.nombres}</td>
                    <td data-label="Correo" className="cell-email">
                      {student.correo}
                    </td>
                    <td data-label="Carrera profesional">{student.carreraProfesional}</td>
                    <td data-label="Acciones" className="cell-actions">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn--secondary btn--xs"
                          onClick={() => onEdit(student)}
                          disabled={isRowDeleting}
                          aria-label={`Editar a ${fullName}`}
                        >
                          {isRowEditing ? 'Editando' : 'Editar'}
                        </button>
                        <button
                          type="button"
                          className="btn btn--danger-outline btn--xs"
                          onClick={() => onRequestDelete(student)}
                          disabled={isRowDeleting}
                          aria-label={`Eliminar a ${fullName}`}
                        >
                          {isRowDeleting ? 'Eliminando...' : 'Eliminar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
