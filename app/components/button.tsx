export type ButtonTypes = 'primary' | 'secondary' | 'outline' | 'ghost'

export interface ButtonProps {
  variant: ButtonTypes
  children: React.ReactNode
}

export default function Button({ variant, children, ...props }: ButtonProps) {
  return (
    <a className={`btn btn-${variant}`} href="#">
      {children}
    </a>
  )
}
