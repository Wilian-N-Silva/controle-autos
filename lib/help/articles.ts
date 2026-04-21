import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'help')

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
        const { content: _, ...meta } = article
        articles.push(meta)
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
  const filePath = path.join(CONTENT_DIR, category, `${slug}.mdx`)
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
