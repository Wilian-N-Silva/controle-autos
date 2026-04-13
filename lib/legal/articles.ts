import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'legal')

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

export function getAllLegalArticles(): LegalArticleMeta[] {
  if (!fs.existsSync(CONTENT_DIR)) return []

  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith('.mdx'))

  const articles: LegalArticleMeta[] = []

  for (const file of files) {
    const article = parseMdxFile(path.join(CONTENT_DIR, file))
    if (article) {
      const { content: _content, ...meta } = article
      articles.push(meta)
    }
  }

  return articles
}

export function getLegalArticle(slug: string): LegalArticle | null {
  const filePath = path.join(CONTENT_DIR, `${slug}.mdx`)
  return parseMdxFile(filePath)
}
