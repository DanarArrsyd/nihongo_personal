import { useEffect, useState } from 'react'
import { clampProgress } from '../../utils/progress'

const tones = {
  matcha: 'stroke-matcha',
  accent: 'stroke-accent',
  gold: 'stroke-gold',
}

/**
 * Circular progress with an accessible progressbar role.
 * `children` renders in the centre, for example a number and unit.
 * `animateOnMount` draws the ring from 0 on first render; later changes always animate.
 */
export default function ProgressRing({
  animateOnMount = false,
  children,
  label,
  size = 120,
  strokeWidth = 10,
  tone = 'accent',
  trackClassName = 'stroke-paper-deep',
  value = 0,
}) {
  const safeValue = clampProgress(value)
  const [hasMounted, setHasMounted] = useState(!animateOnMount)

  useEffect(() => {
    if (hasMounted) return undefined
    const frame = requestAnimationFrame(() => setHasMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [hasMounted])

  const drawnValue = hasMounted ? safeValue : 0
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - drawnValue / 100)

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={safeValue}
      className="relative inline-grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={trackClassName}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`transition-[stroke-dashoffset] duration-700 ease-out-soft motion-reduce:transition-none ${tones[tone] ?? tones.accent}`}
        />
      </svg>
      {children ? <div className="absolute inset-0 grid place-items-center text-center">{children}</div> : null}
    </div>
  )
}
