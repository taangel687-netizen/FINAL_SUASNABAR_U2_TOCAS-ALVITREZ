export default function FeedbackBanner({ notice, onDismiss }) {
  if (!notice?.message) {
    return null;
  }

  const isError = notice.type === 'error';

  return (
    <div
      className={`banner banner--${notice.type || 'info'}`}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      <p className="banner__text">{notice.message}</p>
      {onDismiss && (
        <button
          type="button"
          className="banner__close"
          onClick={onDismiss}
          aria-label="Cerrar notificación"
        >
          ×
        </button>
      )}
    </div>
  );
}
