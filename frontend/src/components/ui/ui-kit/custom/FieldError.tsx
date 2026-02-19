// ---- generate form error message ----

export const FieldError: React.FC<{ message?: string | undefined | null }> = ({ message }) =>
  message ? <p className="text-error-400 text-xs font-light">{message}</p> : null
