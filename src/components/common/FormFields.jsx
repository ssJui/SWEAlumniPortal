const baseFieldClass =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-navy-600/20 focus:border-navy-700 disabled:bg-slate-100 disabled:text-slate-500';

export function FieldWrapper({ label, htmlFor, required, error, helper, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium text-red-600">{error}</p>
      ) : (
        helper && <p className="text-xs text-slate-500">{helper}</p>
      )}
    </div>
  );
}

export function Input({ label, id, required, error, helper, className = '', ...props }) {
  return (
    <FieldWrapper label={label} htmlFor={id} required={required} error={error} helper={helper}>
      <input
        id={id}
        className={`${baseFieldClass} ${
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-300'
        } ${className}`}
        {...props}
      />
    </FieldWrapper>
  );
}

export function Select({
  label,
  id,
  required,
  error,
  helper,
  options = [],
  className = '',
  children,
  ...props
}) {
  return (
    <FieldWrapper label={label} htmlFor={id} required={required} error={error} helper={helper}>
      <select
        id={id}
        className={`${baseFieldClass} ${
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-300'
        } ${className}`}
        {...props}
      >
        {children ||
          options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
      </select>
    </FieldWrapper>
  );
}

export function Textarea({
  label,
  id,
  required,
  error,
  helper,
  rows = 4,
  className = '',
  ...props
}) {
  return (
    <FieldWrapper label={label} htmlFor={id} required={required} error={error} helper={helper}>
      <textarea
        id={id}
        rows={rows}
        className={`${baseFieldClass} ${
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-300'
        } ${className}`}
        {...props}
      />
    </FieldWrapper>
  );
}
