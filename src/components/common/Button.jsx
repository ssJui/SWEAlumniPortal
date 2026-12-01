const VARIANT_CLASSES = {
  primary:
    'bg-navy-700 text-white hover:bg-navy-800 active:bg-navy-900 focus-visible:ring-navy-600 border border-transparent shadow-xs',
  secondary:
    'bg-slate-100 text-slate-800 hover:bg-slate-200 active:bg-slate-300 focus-visible:ring-slate-400 border border-slate-200',
  outline:
    'bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100 focus-visible:ring-navy-600 border border-slate-300',
  danger:
    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500 border border-transparent',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 focus-visible:ring-emerald-500 border border-transparent',
  ghost:
    'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-400 border border-transparent',
  heroPrimary:
    'bg-sky-600 text-white hover:bg-sky-500 active:bg-sky-700 focus-visible:ring-sky-300 border border-sky-400/40 shadow-sm',
  heroOutline:
    'bg-navy-800 text-white hover:bg-navy-700 active:bg-navy-900 focus-visible:ring-sky-300 border border-slate-400/50',
  heroSecondary:
    'bg-white/10 text-sky-100 hover:bg-white/20 hover:text-white active:bg-white/25 focus-visible:ring-sky-300 border border-white/20',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs font-medium rounded-md gap-1.5',
  md: 'px-4 py-2 text-sm font-medium rounded-lg gap-2',
  lg: 'px-5 py-2.5 text-sm font-semibold rounded-lg gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
