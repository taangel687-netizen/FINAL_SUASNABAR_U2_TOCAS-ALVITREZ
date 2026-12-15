export default function Navbar({ username, onLogout }) {
  return (
    <header className="topbar">
      <div className="topbar__inner">
        <div className="topbar__brand">
          <span className="brand-mark" aria-hidden="true">
            UNCP
          </span>
          <div>
            <h1 className="topbar__title">Registro de Estudiantes</h1>
            <p className="topbar__subtitle">Desarrollo de Aplicaciones Web · IX Semestre</p>
          </div>
        </div>

        <nav className="topbar__actions" aria-label="Acciones de sesión">
          {username && (
            <span className="user-chip" title={`Sesión iniciada como ${username}`}>
              <span className="user-chip__dot" aria-hidden="true" />
              <span className="user-chip__name">{username}</span>
            </span>
          )}
          <button type="button" className="btn btn--secondary btn--sm" onClick={onLogout}>
            Cerrar sesión
          </button>
        </nav>
      </div>
    </header>
  );
}
