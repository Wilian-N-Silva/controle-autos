export type ButtonTypes = 'primary' | 'secondary' | 'outline' | 'ghost'

export interface ButtonProps {
  variant: ButtonTypes
  disabled: boolean
  children: React.ReactNode
}
