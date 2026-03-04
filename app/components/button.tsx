import { ButtonProps } from './button.types'

export default function Button({ variant, children, ...props }: ButtonProps) {
  return (
    <a className={`btn btn-${variant}`} href="#">
      {children}
    </a>
  )
}
