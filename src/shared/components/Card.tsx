import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

type CardProps<T extends ElementType> = {
  as?: T
  className?: string
  children?: ReactNode
} & Omit<ComponentPropsWithoutRef<T>, 'className' | 'children'>

export function Card<T extends ElementType = 'div'>({
  as,
  className = '',
  style,
  children,
  ...rest
}: CardProps<T>) {
  const Component = (as ?? 'div') as ElementType

  return (
    <Component
      className={className}
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        ...style,
      }}
      {...rest}
    >
      {children}
    </Component>
  )
}
