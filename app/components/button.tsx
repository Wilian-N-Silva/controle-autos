// components/ui/Button.tsx
import Link from 'next/link'
import { type ComponentProps } from 'react'

// ─── Variantes ────────────────────────────────────────────────────────────────

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type Size = 'sm' | 'md' | 'lg'
type Align = 'center' | 'left'

const aligns: Record<Align, string> = {
  center: 'justify-center',
  left: 'justify-start',
}

const variants: Record<Variant, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  secondary: 'bg-slate-100 text-slate-800 hover:bg-slate-200',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100',
  outline:
    'bg-transparent text-slate-700 hover:bg-slate-100 border border-white',
  danger: 'bg-red-600 text-white hover:bg-red-700',
}

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
}

const base = `
  inline-flex items-center justify-center gap-2
  font-medium rounded transition-colors
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
  disabled:opacity-40 disabled:cursor-not-allowed
  aria-[busy=true]:cursor-wait
`

// ─── Props ────────────────────────────────────────────────────────────────────

type BaseProps = {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: React.ReactNode
  align?: Align
}

// Quando tem href → renderiza Link
type AsLink = BaseProps &
  ComponentProps<typeof Link> & {
    href: string
    external?: boolean
  }

// Quando não tem href → renderiza button
type AsButton = BaseProps &
  ComponentProps<'button'> & {
    href?: never
    external?: never
  }

type Props = AsLink | AsButton

// ─── Componente ───────────────────────────────────────────────────────────────

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  align,
  children,
  className = '',
  ...props
}: Props) {
  const classes = [
    base,
    variants[variant],
    sizes[size],
    aligns[align ?? 'center'],
    className,
  ]
    .join(' ')
    .trim()

  const content = (
    <>
      {loading && <Spinner />}
      {!loading && icon}
      {children}
    </>
  )

  if ('href' in props && props.href) {
    const { href: to, external, ...rest } = props as AsLink
    return (
      <Link href={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

  if ('href' in props && props.external) {
    const { href: to, external, ...rest } = props as AsLink
    return (
      <a
        href={to}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        {...rest}
      >
        {content}
      </a>
    )
  }

  // Botão comum
  const { href, external, ...rest } = props as AsButton
  return (
    <button
      className={classes}
      disabled={(props as AsButton).disabled || loading}
      aria-busy={loading}
      {...rest}
    >
      {content}
    </button>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"
      />
    </svg>
  )
}
