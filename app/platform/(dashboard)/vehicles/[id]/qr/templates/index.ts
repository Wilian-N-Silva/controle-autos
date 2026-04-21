import type { ComponentType } from 'react'
import type { TemplateProps, TemplateName } from '../types'
import Classico from './classico'
import Vitrine from './vitrine'
import Etiqueta from './etiqueta'

type TemplateEntry = {
  label: string
  component: ComponentType<TemplateProps>
}

export const templates: Record<TemplateName, TemplateEntry> = {
  classico: { label: 'Clássico', component: Classico },
  vitrine: { label: 'Vitrine', component: Vitrine },
  etiqueta: { label: 'Etiqueta (4x)', component: Etiqueta },
}

export const templateNames = Object.keys(templates) as TemplateName[]
