import type { CSSProperties, ReactNode } from 'react'

export type BadgeTone = 'success' | 'warning' | 'error' | 'info' | 'neutral'

const BADGE_STYLES: Record<
  BadgeTone,
  { background: string; border: string; color: string }
> = {
  success: { background: '#eaf4ec', border: '#6aaa7a', color: '#1e4d2b' },
  warning: { background: '#fdf5e6', border: '#d4a84b', color: '#7a5c00' },
  error: { background: '#fdf0ec', border: '#e2a090', color: 'var(--accent)' },
  info: { background: '#eef2f7', border: '#9db4c9', color: '#33506b' },
  neutral: {
    background: 'var(--muted)',
    border: 'var(--border)',
    color: 'var(--muted-foreground)',
  },
}

export function Badge({
  tone = 'neutral',
  children,
  className = '',
  style,
}: {
  tone?: BadgeTone
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  const palette = BADGE_STYLES[tone]

  return (
    <span
      className={`text-xs px-2 py-0.5 ${className}`.trim()}
      style={{
        background: palette.background,
        border: `1px solid ${palette.border}`,
        color: palette.color,
        borderRadius: 12,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </span>
  )
}
