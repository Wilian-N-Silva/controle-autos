import { nanoid } from 'nanoid'

export function generateShortCode(): string {
  return nanoid(10)
}

export function generateSlug(
  brand: string,
  model: string,
  yearModel: number,
): string {
  const base = `${brand} ${model} ${yearModel}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()

  return `${base}-${nanoid(8)}`
}

export function generateTitle(
  brand: string,
  model: string,
  version: string,
  yearModel: number,
): string {
  const capitalize = (s: string) =>
    s.replace(/\b\w/g, (c) => c.toUpperCase())

  return `${capitalize(brand)} ${capitalize(model)} ${capitalize(version)} ${yearModel}`
}
