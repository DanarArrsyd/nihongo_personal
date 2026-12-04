const variants = {
  primary: 'bg-accent text-white shadow-[0_8px_22px_rgba(201,74,69,0.18)] hover:bg-[#B9403C]',
  secondary: 'border border-border bg-surface text-ink hover:border-[#C9C0B2] hover:bg-white',
  ghost: 'text-ink-muted hover:bg-paper-deep hover:text-ink',
}

const sizes = {
  sm: 'min-h-9 rounded-lg px-3 py-1.5 text-[0.8rem]',
  md: 'min-h-11 rounded-xl px-4 py-2.5 text-sm',
  lg: 'min-h-13 rounded-2xl px-5 py-3 text-base',
}

export default function Button({
  block = false,
  children,
  className = '',
  size = 'md',
  type = 'button',
  variant = 'primary',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-out-soft select-none active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${sizes[size]} ${block ? 'w-full' : ''} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
