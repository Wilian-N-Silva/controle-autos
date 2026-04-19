import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { Button as UIButton } from '@/app/components/ui/button'
import { cn } from '@/lib/utils/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type Size = 'sm' | 'md' | 'lg'
type Align = 'center' | 'left'

const variantMap = {
  primary: 'default',
  secondary: 'secondary',
  ghost: 'ghost',
  danger: 'destructive',
  outline: 'outline',
} as const

const sizeMap = {
  sm: 'sm',
  md: 'default',
  lg: 'lg',
} as const

const aligns: Record<Align, string> = {
  center: 'justify-center',
  left: 'justify-start',
}

type BaseProps = {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: ReactNode
  align?: Align
}

type AsLink = BaseProps &
  Omit<ComponentProps<typeof Link>, 'href'> & {
    href: string
    external?: boolean
  }

type AsButton = BaseProps &
  ComponentProps<'button'> & {
    href?: never
    external?: never
  }

type Props = AsLink | AsButton

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  align,
  children,
  className,
  ...props
}: Props) {
  const classes = cn(aligns[align ?? 'center'], className)
  const content = (
    <>
      {loading && <Spinner />}
      {!loading && icon}
      {children}
    </>
  )

  if ('href' in props && props.href) {
    const { href, external, ...rest } = props as AsLink

    if (external) {
      return (
        <UIButton
          asChild
          variant={variantMap[variant]}
          size={sizeMap[size]}
          className={classes}
          aria-busy={loading}
        >
          <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
            {content}
          </a>
        </UIButton>
      )
    }

    return (
      <UIButton
        asChild
        variant={variantMap[variant]}
        size={sizeMap[size]}
        className={classes}
        aria-busy={loading}
      >
        <Link href={href} {...rest}>
          {content}
        </Link>
      </UIButton>
    )
  }

  const buttonProps = props as AsButton

  return (
    <UIButton
      {...buttonProps}
      variant={variantMap[variant]}
      size={sizeMap[size]}
      className={classes}
      disabled={buttonProps.disabled || loading}
      aria-busy={loading}
    >
      {content}
    </UIButton>
  )
}

function Spinner() {
  return (
    <svg className="size-4 animate-spin" fill="none" viewBox="0 0 24 24">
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
