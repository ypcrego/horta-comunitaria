import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

const controlStyle = {
  background: 'var(--background)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--foreground)',
}

export function FormField({
  htmlFor,
  label,
  children,
  className,
}: {
  htmlFor?: string
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="block text-xs uppercase tracking-widest mb-1.5"
        style={{ color: 'var(--muted-foreground)' }}
      >
        {label}
      </label>
      {children}
    </div>
  )
}

export function TextInput({
  className = '',
  style,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-3 py-2.5 text-sm outline-none ${className}`.trim()}
      style={{ ...controlStyle, ...style }}
    />
  )
}

export function SelectInput({
  className = '',
  style,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full px-3 py-2.5 text-sm outline-none ${className}`.trim()}
      style={{ ...controlStyle, ...style }}
    />
  )
}

export function TextareaInput({
  className = '',
  style,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full px-3 py-2.5 text-sm outline-none ${className}`.trim()}
      style={{ ...controlStyle, ...style }}
    />
  )
}
