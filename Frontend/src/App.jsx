import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiError,
  createStudent,
  deleteStudent,
  fetchStudents,
  updateStudent,
} from './api/client.js';
import AuthView from './components/AuthView.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import FeedbackBanner from './components/FeedbackBanner.jsx';
import Navbar from './components/Navbar.jsx';
import StudentForm from './components/StudentForm.jsx';
import StudentTable from './components/StudentTable.jsx';
import {
  clearToken,
  decodeTokenSubject,
  getStoredToken,
  saveToken,
} from './utils/session.js';

function sortStudents(list) {
  return [...list].sort((a, b) => {
    const byLast = (a.apellidos || '').localeCompare(b.apellidos || '', 'es', {
      sensitivity: 'base',
    });
    if (byLast !== 0) {
      return byLast;
    }
    const byFirst = (a.nombres || '').localeCompare(b.nombres || '', 'es', {
      sensitivity: 'base',
    });
    if (byFirst !== 0) {
      return byFirst;
    }
    return Number(a.id || 0) - Number(b.id || 0);
  });
}

export default function App() {
  const [token, setToken] = useState(() => getStoredToken());
  const [username, setUsername] = useState(() => decodeTokenSubject(getStoredToken()));
  const [sessionNotice, setSessionNotice] = useState(null);

  const [students, setStudents] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [bannerNotice, setBannerNotice] = useState(null);

  const [editingStudent, setEditingStudent] = useState(null);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const activeTokenRef = useRef(token);
  activeTokenRef.current = token;

  const resetProtectedState = useCallback(() => {
    setStudents([]);
    setIsLoadingList(false);
    setLoadError('');
    setBannerNotice(null);
    setEditingStudent(null);
    setStudentToDelete(null);
    setIsDeleting(false);
  }, []);

  const handleUnauthorized = useCallback(
    (message) => {
      clearToken();
      activeTokenRef.current = null;
      setToken(null);
      setUsername(null);
      resetProtectedState();
      setSessionNotice({
        type: 'error',
        message:
          message || 'Tu sesión expiró o el token no es válido. Inicia sesión nuevamente.',
      });
    },
    [resetProtectedState]
  );

  const loadStudents = useCallback(
    async (authToken) => {
      if (!authToken) {
        return;
      }

      setIsLoadingList(true);
      setLoadError('');

      try {
        const data = await fetchStudents(authToken);
        if (activeTokenRef.current !== authToken) {
          return;
        }
        setStudents(Array.isArray(data) ? sortStudents(data) : []);
      } catch (error) {
        if (activeTokenRef.current !== authToken) {
          return;
        }
        if (error instanceof ApiError && error.isUnauthorized) {
          handleUnauthorized(error.message);
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : 'No se pudo obtener la lista de estudiantes.';
        setLoadError(message);
        setBannerNotice({ type: 'error', message });
      } finally {
        if (activeTokenRef.current === authToken) {
          setIsLoadingList(false);
        }
      }
    },
    [handleUnauthorized]
  );

  useEffect(() => {
    if (token) {
      loadStudents(token);
    }
  }, [token, loadStudents]);

  function handleLoginSuccess(newToken, fallbackUsername) {
    saveToken(newToken);
    activeTokenRef.current = newToken;
    setToken(newToken);
    setUsername(decodeTokenSubject(newToken) || fallbackUsername || null);
    setSessionNotice(null);
    setBannerNotice({
      type: 'success',
      message: 'Sesión iniciada correctamente.',
    });
  }

  function handleLogout() {
    clearToken();
    activeTokenRef.current = null;
    setToken(null);
    setUsername(null);
    resetProtectedState();
    setSessionNotice({
      type: 'info',
      message: 'Sesión cerrada correctamente.',
    });
  }

  async function handleSaveStudent(payload, editingId) {
    if (!token) {
      return;
    }

    try {
      if (editingId !== null && editingId !== undefined) {
        const updated = await updateStudent(token, editingId, payload);
        setEditingStudent(null);
        setBannerNotice({
          type: 'success',
          message: `Estudiante ${updated.nombres} ${updated.apellidos} actualizado correctamente.`,
        });
      } else {
        const created = await createStudent(token, payload);
        setBannerNotice({
          type: 'success',
          message: `Estudiante ${created.nombres} ${created.apellidos} registrado correctamente.`,
        });
      }
      await loadStudents(token);
    } catch (error) {
      if (error instanceof ApiError && error.isUnauthorized) {
        handleUnauthorized(error.message);
        throw error;
      }
      if (error instanceof ApiError && error.isNotFound && editingId !== null) {
        setEditingStudent(null);
        setBannerNotice({
          type: 'error',
          message: 'El estudiante ya no existe en el servidor. Se actualizó la lista.',
        });
        await loadStudents(token);
        return;
      }
      throw error;
    }
  }

  function handleStartEdit(student) {
    setEditingStudent(student);
    setBannerNotice(null);
    const formHeading = document.getElementById('student-form-title');
    if (formHeading && typeof formHeading.scrollIntoView === 'function') {
      formHeading.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function handleConfirmDelete() {
    if (!token || !studentToDelete) {
      return;
    }

    const target = studentToDelete;
    setIsDeleting(true);

    try {
      await deleteStudent(token, target.id);
      setStudentToDelete(null);
      if (editingStudent?.id === target.id) {
        setEditingStudent(null);
      }
      setBannerNotice({
        type: 'success',
        message: `Estudiante ${target.nombres} ${target.apellidos} eliminado correctamente.`,
      });
      await loadStudents(token);
    } catch (error) {
      setStudentToDelete(null);
      if (error instanceof ApiError && error.isUnauthorized) {
        handleUnauthorized(error.message);
        return;
      }
      if (error instanceof ApiError && error.isNotFound) {
        if (editingStudent?.id === target.id) {
          setEditingStudent(null);
        }
        setBannerNotice({
          type: 'error',
          message: 'El estudiante ya había sido eliminado. Se actualizó la lista.',
        });
        await loadStudents(token);
        return;
      }
      setBannerNotice({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo eliminar el estudiante.',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  if (!token) {
    return (
      <AuthView
        sessionNotice={sessionNotice}
        onClearSessionNotice={() => setSessionNotice(null)}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="app-shell">
      <Navbar username={username} onLogout={handleLogout} />

      <main className="dashboard">
        <div className="dashboard__banner">
          <FeedbackBanner notice={bannerNotice} onDismiss={() => setBannerNotice(null)} />
        </div>

        <div className="dashboard__grid">
          <div className="dashboard__form-col">
            <StudentForm
              editingStudent={editingStudent}
              onSave={handleSaveStudent}
              onCancelEdit={() => setEditingStudent(null)}
            />
          </div>

          <div className="dashboard__table-col">
            <StudentTable
              students={students}
              isLoading={isLoadingList}
              loadError={loadError}
              editingId={editingStudent?.id ?? null}
              deletingId={isDeleting ? studentToDelete?.id ?? null : null}
              onEdit={handleStartEdit}
              onRequestDelete={(student) => setStudentToDelete(student)}
              onReload={() => loadStudents(token)}
            />
          </div>
        </div>
      </main>

      <ConfirmDialog
        student={studentToDelete}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setStudentToDelete(null);
          }
        }}
      />
    </div>
  );
}
