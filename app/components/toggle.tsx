import { CheckIcon, PlusIcon } from 'lucide-react'
import Button from './button'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type Size = 'sm' | 'md' | 'lg'

type ToggleProps = {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  variant?: Variant
  size?: Size
  icon?: React.ReactNode
  children?: React.ReactNode
  className?: string
  disabled?: boolean
}

export function ToggleButton({
  pressed,
  onPressedChange,
  ...props
}: ToggleProps) {
  return (
    <Button
      {...props}
      variant={pressed ? 'primary' : 'outline'}
      aria-pressed={pressed}
      icon={pressed ? <CheckIcon /> : <PlusIcon />}
      onClick={() => onPressedChange(!pressed)}
    />
  )
}
