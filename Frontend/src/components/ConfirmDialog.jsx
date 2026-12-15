import { useEffect, useRef } from 'react';

export default function ConfirmDialog({ student, isDeleting, onConfirm, onCancel }) {
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!student) {
      return undefined;
    }

    cancelBtnRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, isDeleting, onCancel]);

  if (!student) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          onCancel();
        }
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-desc"
      >
        <h2 id="confirm-delete-title" className="modal__title">
          ¿Eliminar estudiante?
        </h2>
        <p id="confirm-delete-desc" className="modal__body">
          Esta acción eliminará permanentemente a{' '}
          <strong>
            {student.nombres} {student.apellidos}
          </strong>{' '}
          (código <code>{student.codigo}</code>, DNI <code>{student.dni}</code>).
        </p>

        <div className="modal__actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
          </button>
        </div>
      </div>
    </div>
  );
}
