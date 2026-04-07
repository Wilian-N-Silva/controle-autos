# PRD — Central de Ajuda Markdown-first para o Controle.autos

## Status
Aprovado — Day One

## Objetivo
Disponibilizar uma Central de Ajuda pública desde o dia zero do lançamento do Controle.autos, com artigos e vídeos tutoriais incorporados, sem construir um CMS administrativo nesta fase.

A solução deve ser simples, rápida de publicar, barata de manter e compatível com a stack atual do projeto.

---

## Contexto

O Controle.autos atende lojistas com baixa maturidade digital e precisa reduzir atrito de onboarding, dúvidas repetitivas e dependência excessiva de suporte manual. A documentação do projeto já trata a base de conhecimento como item crítico de suporte e retenção, inclusive com 5 artigos essenciais no MVP.

Ao mesmo tempo, o roadmap atual já possui escopo relevante em andamento e pendências mais centrais para o produto. Portanto, construir um CMS interno agora adicionaria complexidade prematura e desviaria foco do core.

---

## Decisão de Produto

### O que será feito agora
Uma Central de Ajuda pública, baseada em Markdown/MDX, dentro do mesmo repositório do projeto.

### O que não será feito agora
Um CMS administrativo para criar, editar, publicar e versionar artigos via painel.

### Diretriz
No lançamento, a ajuda precisa existir. O CMS não.

---

## Problema

Hoje, sem uma central de ajuda estruturada:
- o onboarding depende demais de atendimento manual
- o suporte tende a virar gargalo do fundador
- dúvidas simples se repetem
- a ativação do usuário fica mais fraca
- o produto perde clareza para um público pouco técnico

---

## Objetivos do MVP

1. Ter uma área pública de ajuda acessível desde o lançamento.
2. Publicar os artigos essenciais para onboarding e uso inicial.
3. Embutir vídeos tutoriais oficiais.
4. Permitir manutenção simples diretamente no repositório.
5. Reaproveitar a stack atual em Next.js App Router.
6. Facilitar links contextuais vindos do dashboard e do suporte.

---

## Não objetivos

- editor visual de artigos
- workflow editorial com rascunho/aprovação
- painel admin de documentação
- controle de permissões de autor/editor
- comentários em artigos
- analytics avançado da documentação
- sistema de FAQ dinâmico via banco
- blog multi-tenant
- versionamento público por release

---

## Público-alvo

### Primário
Lojistas usuários do Controle.autos em fase de onboarding e primeiros usos.

### Secundário
Equipe/fundador no suporte e implantação, que passará a usar os artigos como apoio para atendimento.

---

## Solução Proposta

Implementar uma Central de Ajuda pública em MDX, hospedada no próprio app Next.js, com:
- páginas estáticas
- estrutura por categorias
- vídeos incorporados do YouTube
- componentes reutilizáveis para callouts, passos e links relacionados
- SEO básico por artigo
- navegação simples e clara

---

## Arquitetura Funcional

### Estrutura de rotas

| Rota | O que mostra |
|------|-------------|
| `/ajuda` | Página principal — busca + grid de categorias + artigos populares |
| `/ajuda/[categoria]` | Lista de artigos da categoria |
| `/ajuda/[categoria]/[slug]` | Artigo individual com sidebar de navegação |

### Hosting da rota

A Central de Ajuda vive no **domínio raiz** (sem subdomínio), dentro do route group `(marketing)`.
- URL pública: `https://controle.autos/ajuda/...`
- Local dev: `http://localhost:3000/ajuda/...`

Nenhum subdomínio necessário — mesma estratégia do marketing site.

### Estrutura de conteúdo no repositório

```
content/help/
  getting-started/
    acesso-inicial.mdx
    complete-seu-cadastro.mdx
  vehicles/
    cadastrar-primeiro-veiculo.mdx
    adicionar-fotos.mdx
    busca-por-placa.mdx
  leads/
    ver-e-responder-leads.mdx
  marketing/
    gerar-posts.mdx
    usar-descricao-ia.mdx
  billing/
    planos-e-precos.mdx
    alterar-plano.mdx
  domains/
    dominio-e-publicacao.mdx
```

### Frontmatter Schema

Cada arquivo `.mdx` começa com frontmatter YAML:

```yaml
---
title: "Como cadastrar seu primeiro veículo"
description: "Passo a passo para adicionar um veículo ao seu estoque no Controle.autos"
category: "vehicles"
categoryLabel: "Veículos"
order: 1                    # ordem dentro da categoria (menor = primeiro)
videoUrl: "https://youtube.com/watch?v=..."   # opcional
relatedArticles:            # opcional
  - "vehicles/adicionar-fotos"
  - "getting-started/complete-seu-cadastro"
updatedAt: "2026-04-07"
---
```

### Categorias

Definidas em arquivo de configuração (não em banco):

```typescript
// lib/help/categories.ts
export const HELP_CATEGORIES = [
  { slug: 'getting-started', label: 'Primeiros passos',   icon: 'Rocket',      order: 1 },
  { slug: 'vehicles',        label: 'Veículos',           icon: 'Car',         order: 2 },
  { slug: 'leads',           label: 'Leads',              icon: 'Users',       order: 3 },
  { slug: 'marketing',       label: 'Marketing & IA',     icon: 'Sparkles',    order: 4 },
  { slug: 'billing',         label: 'Planos e cobrança',  icon: 'CreditCard',  order: 5 },
  { slug: 'domains',         label: 'Domínio e site',     icon: 'Globe',       order: 6 },
]
```

---

## Componentes MDX

Componentes reutilizáveis disponíveis dentro dos arquivos `.mdx`:

### `<Callout type="info|warning|tip">`
Caixa de destaque com ícone e cor por tipo.
```mdx
<Callout type="tip">
  Dica: use o atalho de busca por placa para preencher os dados automaticamente.
</Callout>
```

### `<Steps>`
Lista numerada de passos com visual distinto.
```mdx
<Steps>
1. Acesse o menu **Pátio** na barra lateral
2. Clique em **Novo veículo**
3. Informe a placa ou preencha manualmente
</Steps>
```

### `<Video url="..." />`
Embed responsivo de YouTube.
```mdx
<Video url="https://youtube.com/watch?v=abc123" />
```

### `<RelatedArticles />`
Renderiza automaticamente a lista de artigos relacionados definidos no frontmatter.

---

## Busca

### MVP: busca client-side
1. Na build, gerar um índice JSON com todos os artigos (title, description, category, slug)
2. Arquivo: `content/help/search-index.json` (gerado via script ou em build time)
3. Na página `/ajuda`, input de busca filtra o índice em tempo real (client-side)
4. Sem dependência externa, sem API, funciona offline

### Futuro (se necessário)
Migrar para Algolia, Typesense ou Pagefind para busca full-text nos conteúdos.

---

## SEO

Cada artigo deve gerar:
- `<title>` — `{title} | Central de Ajuda — controle.autos`
- `<meta name="description">` — `{description}`
- Open Graph tags (title, description, type: article)
- `<link rel="canonical">` — URL canônica
- JSON-LD `Article` schema (optional, low priority)
- Sitemap entry via `generateStaticParams`

A página `/ajuda` deve ter:
- `<title>` — `Central de Ajuda — controle.autos`
- `<meta name="description">` — `Artigos, tutoriais e vídeos para usar o Controle.autos`

---

## Layout e navegação

### Página principal (`/ajuda`)
```
┌─────────────────────────────────────────┐
│  Central de Ajuda                       │
│  [🔍 Buscar artigos...]                │
│                                         │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐  │
│  │ Rocket  │ │  Car    │ │ Users   │  │
│  │ Primei- │ │ Veículos│ │ Leads   │  │
│  │ ros     │ │         │ │         │  │
│  │ passos  │ │ 3 arts. │ │ 1 art.  │  │
│  └─────────┘ └─────────┘ └─────────┘  │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐  │
│  │Sparkles │ │CreditCd │ │ Globe   │  │
│  │Marketing│ │ Planos  │ │ Domínio │  │
│  │ & IA    │ │ e cobr. │ │ e site  │  │
│  │ 2 arts. │ │ 2 arts. │ │ 1 art.  │
│  └─────────┘ └─────────┘ └─────────┘  │
│                                         │
│  📌 Artigos populares                   │
│  - Como cadastrar seu primeiro veículo  │
│  - Complete seu cadastro                │
│  - Planos e preços                      │
└─────────────────────────────────────────┘
```

### Página de artigo (`/ajuda/[categoria]/[slug]`)
```
┌──────────────────────────────────────────────────┐
│  ← Voltar para Veículos                          │
│                                                    │
│  ┌──────────────┐  ┌──────────────────────────┐  │
│  │ Sidebar      │  │ Artigo                    │  │
│  │              │  │                            │  │
│  │ Nesta categ. │  │ # Como cadastrar...       │  │
│  │ ● Artigo 1  │  │                            │  │
│  │   Artigo 2  │  │ Conteúdo MDX renderizado   │  │
│  │   Artigo 3  │  │ com componentes custom     │  │
│  │              │  │                            │  │
│  │              │  │ <Video />                  │  │
│  │              │  │ <Steps />                  │  │
│  │              │  │ <Callout />                │  │
│  │              │  │                            │  │
│  │              │  │ ── Artigos relacionados── │  │
│  │              │  │ • Adicionar fotos          │  │
│  │              │  │ • Complete seu cadastro    │  │
│  └──────────────┘  └──────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

### Mobile
- Sidebar colapsa para cima (lista de artigos da categoria acima do conteúdo)
- Grid de categorias vira 2 colunas
- Busca ocupa largura total

---

## Links contextuais (dashboard → ajuda)

O dashboard deve linkar para artigos relevantes em pontos-chave:

| Contexto no dashboard | Link para |
|----------------------|-----------|
| Sidebar → "Central de ajuda" | `/ajuda` |
| Onboarding step 1 (perfil) | `/ajuda/getting-started/complete-seu-cadastro` |
| Pátio vazio (nenhum veículo) | `/ajuda/vehicles/cadastrar-primeiro-veiculo` |
| Página de créditos IA | `/ajuda/marketing/usar-descricao-ia` |
| Billing section (settings) | `/ajuda/billing/planos-e-precos` |
| First vehicle banner | `/ajuda/vehicles/cadastrar-primeiro-veiculo` |

Links abrem em nova aba (`target="_blank"`) para não interromper o fluxo do dashboard.

---

## Abordagem técnica

### MDX processing

Usar `next-mdx-remote` para renderizar MDX server-side:
- Lê arquivos `.mdx` de `content/help/` em build ou request time
- Parseia frontmatter com `gray-matter`
- Renderiza MDX com componentes custom passados como `components` map
- Estáticas via `generateStaticParams` para todas as combinações de `[categoria]/[slug]`

**Dependências:**
```
next-mdx-remote
gray-matter
```

### Utilitários (`lib/help/`)

```typescript
// lib/help/articles.ts
getAllArticles()         // retorna todos os artigos com frontmatter parsed
getArticlesByCategory(category: string)  // filtrado por categoria
getArticle(category: string, slug: string)  // artigo individual
getSearchIndex()        // retorna array leve para busca client-side
```

Estas funções leem do filesystem (`fs.readFileSync`) — funciona em server components e `generateStaticParams`. Resultado cacheável por Next.js.

### Geração de índice de busca

Script ou função build-time que gera:
```json
[
  {
    "title": "Como cadastrar seu primeiro veículo",
    "description": "Passo a passo para adicionar...",
    "category": "vehicles",
    "categoryLabel": "Veículos",
    "slug": "cadastrar-primeiro-veiculo",
    "href": "/ajuda/vehicles/cadastrar-primeiro-veiculo"
  }
]
```

---

## Artigos MVP (day one)

Os 5 artigos essenciais para lançamento, mais 3 de apoio:

### Essenciais (devem existir no dia 1)

| # | Categoria | Slug | Título |
|---|-----------|------|--------|
| 1 | getting-started | `acesso-inicial` | Como acessar o Controle.autos pela primeira vez |
| 2 | getting-started | `complete-seu-cadastro` | Complete seu cadastro — passo a passo |
| 3 | vehicles | `cadastrar-primeiro-veiculo` | Como cadastrar seu primeiro veículo |
| 4 | billing | `planos-e-precos` | Conheça os planos: Test-drive, Start e Turbo |
| 5 | leads | `ver-e-responder-leads` | Como ver e responder leads recebidos |

### Secundários (ideais no dia 1, podem vir na semana 1)

| # | Categoria | Slug | Título |
|---|-----------|------|--------|
| 6 | vehicles | `adicionar-fotos` | Como adicionar fotos aos seus veículos |
| 7 | marketing | `usar-descricao-ia` | Gerar descrições com inteligência artificial |
| 8 | billing | `alterar-plano` | Como mudar de plano ou cancelar |

### Conteúdo dos artigos

Cada artigo deve:
- Ser escrito em linguagem simples e direta (o público tem baixa maturidade digital)
- Ter entre 200-500 palavras
- Usar `<Steps>` para procedimentos passo a passo
- Incluir `<Callout type="tip">` para dicas importantes
- Referenciar artigos relacionados via frontmatter
- Incluir placeholder para `videoUrl` (preenchido quando vídeos forem gravados)

---

## Arquivos a criar/modificar

### Novos

```
content/help/
  getting-started/
    acesso-inicial.mdx
    complete-seu-cadastro.mdx
  vehicles/
    cadastrar-primeiro-veiculo.mdx
    adicionar-fotos.mdx
  leads/
    ver-e-responder-leads.mdx
  marketing/
    usar-descricao-ia.mdx
  billing/
    planos-e-precos.mdx
    alterar-plano.mdx

lib/help/
  articles.ts             — filesystem reader + frontmatter parser
  categories.ts           — category definitions

app/(marketing)/ajuda/
  page.tsx                — homepage: search + category grid
  [categoria]/
    page.tsx              — category article list
    [slug]/
      page.tsx            — article page with MDX rendering

app/components/mdx/
  callout.tsx             — <Callout> component
  steps.tsx               — <Steps> component
  video.tsx               — <Video> component
  related-articles.tsx    — <RelatedArticles> component
```

### Modificados

```
app/components/sidebar.tsx          — link "Central de ajuda" to /ajuda (target _blank)
app/components/first-vehicle-banner.tsx  — add contextual help link
package.json                        — add next-mdx-remote, gray-matter
```

---

## Dependências

| Pacote | Propósito | Tamanho |
|--------|-----------|---------|
| `next-mdx-remote` | Server-side MDX rendering | ~15KB |
| `gray-matter` | Frontmatter parsing | ~5KB |

Nenhuma dependência de banco, API externa, ou infraestrutura adicional.

---

## Métricas de sucesso (pós-lançamento)

- Redução de mensagens de suporte sobre dúvidas cobertas por artigos
- Artigos mais acessados (via analytics existente ou simple page view tracking)
- Cliques em links contextuais do dashboard → ajuda
- Taxa de conclusão de onboarding (artigos como apoio)

---

## Evolução futura (fora deste PRD)

1. **Busca full-text** — Pagefind ou Algolia se a busca client-side ficar lenta com muitos artigos
2. **Feedback por artigo** — "Este artigo foi útil? Sim / Não"
3. **CMS admin** — quando o volume de artigos justificar um editor visual
4. **Multilíngua** — se houver expansão além do Brasil
5. **Base de conhecimento interna** — artigos restritos a admins/suporte
