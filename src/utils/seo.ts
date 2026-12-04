/** Helpers for search-engine and social-sharing metadata. */

export const DEFAULT_SITE_URL = 'https://www.chienchitung.com'
export const DEFAULT_SHARE_IMAGE = 'img/og-default.jpg'

const DESCRIPTION_MAX_LENGTH = 120

export interface PageSeo {
  /** Absolute URL of the page without the .html extension. */
  canonicalUrl: string
  /** Plain-text summary for search results and link previews. */
  description: string
  /** Absolute URL of the image shown in link previews. */
  imageUrl: string
}

/**
 * The site serves pages without their .html extension (Vercel cleanUrls),
 * so canonical and sitemap URLs must use the clean form.
 */
export function toCleanPath(relativePath: string): string {
  const normalized = relativePath.replace(/^\/+/, '')
  if (normalized === 'index.html' || normalized === '') return ''
  return normalized.replace(/\/index\.html$/, '/').replace(/\.html$/, '')
}

export function toAbsoluteUrl(siteUrl: string, relativePath: string): string {
  const base = siteUrl.replace(/\/+$/, '')
  if (/^https?:\/\//.test(relativePath)) return relativePath
  return `${base}/${relativePath.replace(/^\/+/, '')}`
}

/** Build a short plain-text summary from rendered page HTML. */
export function excerptFromHTML(
  html: string,
  maxLength = DESCRIPTION_MAX_LENGTH
): string {
  const text = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength).trim()}…`
}

/** First image in the page that is hosted on the site itself. */
export function firstLocalImage(html: string): string | undefined {
  const match = /<img\b[^>]*\bsrc="(assets\/[^"]+)"/i.exec(html)
  // Pages show compressed photo.png.webp copies; link previews use the
  // original, since some platforms do not accept WebP.
  return match ? match[1].replace(/(\.(?:png|jpe?g))\.webp$/i, '$1') : undefined
}

/** Percent-encode a site path (e.g. Chinese file names) exactly once. */
function encodePath(relativePath: string): string {
  if (/^https?:\/\//.test(relativePath)) return relativePath
  try {
    return encodeURI(decodeURI(relativePath))
  } catch {
    return encodeURI(relativePath)
  }
}

export function buildPageSeo(options: {
  siteUrl: string
  pageUrl: string
  description?: string
  fallbackDescription: string
  image?: string
}): PageSeo {
  const { siteUrl, pageUrl, description, fallbackDescription, image } = options
  return {
    canonicalUrl: toAbsoluteUrl(siteUrl, toCleanPath(pageUrl)),
    description: (description || '').trim() || fallbackDescription,
    imageUrl: toAbsoluteUrl(siteUrl, encodePath(image || DEFAULT_SHARE_IMAGE)),
  }
}
