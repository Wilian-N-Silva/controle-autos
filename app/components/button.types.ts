export type ButtonTypes = 'primary' | 'secondary' | 'outline' | 'ghost'

export interface ButtonProps {
  variant: ButtonTypes
  children: React.ReactNode
}
