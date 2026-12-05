export default function Brand({ compact = false, size = 'md' }) {
  const isSmall = size === 'sm'

  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center bg-accent font-japanese font-bold text-white shadow-[0_6px_16px_rgba(201,74,69,0.2)] ${
          isSmall ? 'size-8 rounded-lg text-base' : 'size-10 rounded-xl text-lg'
        }`}
      >
        栞
      </span>
      <div className={compact ? 'sr-only' : undefined}>
        {isSmall ? null : (
          <p className="text-[0.68rem] font-bold tracking-[0.16em] text-ink-muted uppercase">Belajar bahasa Jepang</p>
        )}
        <p className={`font-bold tracking-[-0.02em] text-ink ${isSmall ? 'text-[0.95rem]' : 'mt-0.5 text-[0.98rem]'}`}>
          Shiori
        </p>
      </div>
    </div>
  )
}
