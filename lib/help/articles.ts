import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'help')
const CONTENT_SEGMENT_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export type ArticleMeta = {
  title: string
  description: string
  category: string
  categoryLabel: string
  order: number
  slug: string
  videoUrl?: string
  relatedArticles?: string[]
  updatedAt?: string
}

export type Article = ArticleMeta & {
  content: string
}

function parseMdxFile(filePath: string, category: string): Article | null {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8')
    const { data, content } = matter(raw)
    const slug = path.basename(filePath, '.mdx')

    return {
      title: data.title ?? slug,
      description: data.description ?? '',
      category: data.category ?? category,
      categoryLabel: data.categoryLabel ?? category,
      order: data.order ?? 99,
      slug,
      videoUrl: data.videoUrl,
      relatedArticles: data.relatedArticles,
      updatedAt: data.updatedAt,
      content,
    }
  } catch {
    return null
  }
}

function isSafeContentSegment(value: string): boolean {
  return CONTENT_SEGMENT_PATTERN.test(value)
}

function findArticleFile(category: string, slug: string): string | null {
  if (!isSafeContentSegment(category) || !isSafeContentSegment(slug)) {
    return null
  }

  if (!fs.existsSync(CONTENT_DIR)) return null

  const categoryEntry = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .find((entry) => entry.isDirectory() && entry.name === category)
  if (!categoryEntry) return null

  const categoryDir = path.join(CONTENT_DIR, categoryEntry.name)
  const expectedFileName = `${slug}.mdx`
  const fileEntry = fs
    .readdirSync(categoryDir, { withFileTypes: true })
    .find((entry) => entry.isFile() && entry.name === expectedFileName)

  return fileEntry ? path.join(categoryDir, fileEntry.name) : null
}

function toArticleMeta(article: Article): ArticleMeta {
  return {
    title: article.title,
    description: article.description,
    category: article.category,
    categoryLabel: article.categoryLabel,
    order: article.order,
    slug: article.slug,
    videoUrl: article.videoUrl,
    relatedArticles: article.relatedArticles,
    updatedAt: article.updatedAt,
  }
}

export function getAllArticles(): ArticleMeta[] {
  const articles: ArticleMeta[] = []

  if (!fs.existsSync(CONTENT_DIR)) return articles

  const categories = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())

  for (const cat of categories) {
    const catDir = path.join(CONTENT_DIR, cat.name)
    const files = fs
      .readdirSync(catDir)
      .filter((f) => f.endsWith('.mdx'))

    for (const file of files) {
      const article = parseMdxFile(path.join(catDir, file), cat.name)
      if (article) {
        articles.push(toArticleMeta(article))
      }
    }
  }

  return articles.sort((a, b) => a.order - b.order)
}

export function getArticlesByCategory(category: string): ArticleMeta[] {
  return getAllArticles().filter((a) => a.category === category)
}

export function getArticle(
  category: string,
  slug: string,
): Article | null {
  const filePath = findArticleFile(category, slug)
  if (!filePath) return null
  return parseMdxFile(filePath, category)
}

export function getSearchIndex(): Pick<
  ArticleMeta,
  'title' | 'description' | 'category' | 'categoryLabel' | 'slug'
>[] {
  return getAllArticles().map(({ title, description, category, categoryLabel, slug }) => ({
    title,
    description,
    category,
    categoryLabel,
    slug,
  }))
}
