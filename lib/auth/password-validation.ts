export const PASSWORD_MIN_LENGTH = 8

export type PasswordRuleKey =
  | 'length'
  | 'lowercase'
  | 'uppercase'
  | 'digit'

export type PasswordRule = {
  key: PasswordRuleKey
  label: string
  test: (value: string) => boolean
}

export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    key: 'length',
    label: `Pelo menos ${PASSWORD_MIN_LENGTH} caracteres`,
    test: (v) => v.length >= PASSWORD_MIN_LENGTH,
  },
  {
    key: 'lowercase',
    label: 'Uma letra minúscula',
    test: (v) => /[a-z]/.test(v),
  },
  {
    key: 'uppercase',
    label: 'Uma letra maiúscula',
    test: (v) => /[A-Z]/.test(v),
  },
  {
    key: 'digit',
    label: 'Um número',
    test: (v) => /\d/.test(v),
  },
] as const

export type PasswordValidationResult = {
  valid: boolean
  errors: string[]
  failedRules: PasswordRuleKey[]
}

export function validatePassword(password: string): PasswordValidationResult {
  const failed = PASSWORD_RULES.filter((rule) => !rule.test(password))
  return {
    valid: failed.length === 0,
    errors: failed.map((r) => r.label),
    failedRules: failed.map((r) => r.key),
  }
}
