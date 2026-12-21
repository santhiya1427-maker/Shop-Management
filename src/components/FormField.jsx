export default function FormField({
  label,
  htmlFor,
  required = false,
  error = '',
  hint = '',
  className = '',
  children,
}) {
  return (
    <div className={`form-field ${className}`}>
      {label && (
        <label className="form-field__label" htmlFor={htmlFor}>
          {label}
          {required && <span className="form-field__required" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="form-field__hint">{hint}</p>}
      {error && (
        <p className="form-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
