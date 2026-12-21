import { FiCheckCircle, FiAlertCircle, FiX } from 'react-icons/fi';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  const isError = toast.type === 'error';

  return (
    <div
      className={`toast no-print ${isError ? 'toast--error' : 'toast--success'}`}
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
    >
      {isError ? (
        <FiAlertCircle className="toast__icon" aria-hidden="true" />
      ) : (
        <FiCheckCircle className="toast__icon" aria-hidden="true" />
      )}
      <span className="toast__message">{toast.message}</span>
      <button
        type="button"
        className="toast__close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <FiX />
      </button>
    </div>
  );
}
