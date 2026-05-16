import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'legal')
const CONTENT_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export type LegalArticleMeta = {
  title: string
  description: string
  slug: string
  updatedAt?: string
}

export type LegalArticle = LegalArticleMeta & {
  content: string
}

function parseMdxFile(filePath: string): LegalArticle | null {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8')
    const { data, content } = matter(raw)
    const slug = path.basename(filePath, '.mdx')

    return {
      title: data.title ?? slug,
      description: data.description ?? '',
      slug,
      updatedAt: data.updatedAt,
      content,
    }
  } catch {
    return null
  }
}

function isSafeContentSlug(value: string): boolean {
  return CONTENT_SLUG_PATTERN.test(value)
}

function findLegalArticleFile(slug: string): string | null {
  if (!isSafeContentSlug(slug)) return null
  if (!fs.existsSync(CONTENT_DIR)) return null

  const expectedFileName = `${slug}.mdx`
  const fileEntry = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .find((entry) => entry.isFile() && entry.name === expectedFileName)

  return fileEntry ? path.join(CONTENT_DIR, fileEntry.name) : null
}

function toLegalArticleMeta(article: LegalArticle): LegalArticleMeta {
  return {
    title: article.title,
    description: article.description,
    slug: article.slug,
    updatedAt: article.updatedAt,
  }
}

export function getAllLegalArticles(): LegalArticleMeta[] {
  if (!fs.existsSync(CONTENT_DIR)) return []

  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith('.mdx'))

  const articles: LegalArticleMeta[] = []

  for (const file of files) {
    const article = parseMdxFile(path.join(CONTENT_DIR, file))
    if (article) {
      articles.push(toLegalArticleMeta(article))
    }
  }

  return articles
}

export function getLegalArticle(slug: string): LegalArticle | null {
  const filePath = findLegalArticleFile(slug)
  if (!filePath) return null
  return parseMdxFile(filePath)
}
