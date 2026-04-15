// CNPJ — suporte ao formato alfanumérico ANPJ-2026.
// Aceita CNPJ tradicional (14 dígitos) e o novo formato com
// 12 caracteres alfanuméricos [A-Z0-9] + 2 dígitos verificadores.
// Algoritmo de DV conforme referência da Receita Federal.

const REGEX_NON_ALLOWED = /[^A-Z\d./-]/i
const REGEX_MASK_CHARS = /[./-]/g
const REGEX_CNPJ = /^[A-Z\d]{12}\d{2}$/
const CNPJ_LENGTH = 14
const CNPJ_BODY_LENGTH = 12
const BASE_CHAR_CODE = '0'.charCodeAt(0)
const DV_WEIGHTS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
const ZEROED_CNPJ = '0'.repeat(CNPJ_LENGTH)

export function normalizeCnpj(input: string): string {
  return input.replace(REGEX_MASK_CHARS, '').toUpperCase()
}

export function formatCnpjMask(input: string): string {
  const raw = normalizeCnpj(input).slice(0, CNPJ_LENGTH)
  if (raw.length <= 2) return raw
  if (raw.length <= 5) return `${raw.slice(0, 2)}.${raw.slice(2)}`
  if (raw.length <= 8) return `${raw.slice(0, 2)}.${raw.slice(2, 5)}.${raw.slice(5)}`
  if (raw.length <= 12)
    return `${raw.slice(0, 2)}.${raw.slice(2, 5)}.${raw.slice(5, 8)}/${raw.slice(8)}`
  return `${raw.slice(0, 2)}.${raw.slice(2, 5)}.${raw.slice(5, 8)}/${raw.slice(8, 12)}-${raw.slice(12)}`
}

function calculateCnpjDv(body: string): string {
  let sum1 = 0
  let sum2 = 0
  for (let i = 0; i < CNPJ_BODY_LENGTH; i++) {
    const value = body.charCodeAt(i) - BASE_CHAR_CODE
    sum1 += value * DV_WEIGHTS[i + 1]
    sum2 += value * DV_WEIGHTS[i]
  }
  const dv1 = sum1 % 11 < 2 ? 0 : 11 - (sum1 % 11)
  sum2 += dv1 * DV_WEIGHTS[CNPJ_BODY_LENGTH]
  const dv2 = sum2 % 11 < 2 ? 0 : 11 - (sum2 % 11)
  return `${dv1}${dv2}`
}

export function isValidCnpj(input: string): boolean {
  if (!input || REGEX_NON_ALLOWED.test(input)) return false
  const raw = normalizeCnpj(input)
  if (!REGEX_CNPJ.test(raw) || raw === ZEROED_CNPJ) return false
  const body = raw.slice(0, CNPJ_BODY_LENGTH)
  const dv = raw.slice(CNPJ_BODY_LENGTH)
  return calculateCnpjDv(body) === dv
}

export function hasValidCnpjShape(input: string): boolean {
  if (!input) return false
  const raw = normalizeCnpj(input)
  return REGEX_CNPJ.test(raw)
}

export function isAlphanumericCnpj(input: string): boolean {
  const raw = normalizeCnpj(input)
  return REGEX_CNPJ.test(raw) && /[A-Z]/.test(raw.slice(0, CNPJ_BODY_LENGTH))
}
