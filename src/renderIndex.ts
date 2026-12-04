import fs from 'fs'
import path from 'path'

import { log } from './utils/misc'
import { RenderIndexTask } from './types'
import { DEFAULT_SITE_URL, buildPageSeo } from './utils/seo'

export function renderIndex(task: RenderIndexTask): void {
  const siteMeta = task.data.siteContext
  const { renderer } = task.tools
  const config = task.config

  const outDir = config.outDir
  const indexPath = path.join(outDir, 'index.html')

  const siteUrl = siteMeta.siteUrl || DEFAULT_SITE_URL
  const homeDescription =
    '董建祺 (Jackie Tung)，數位成長分析師與 AI 應用開發者。協助企業從數據中找到關鍵洞察，提供數據策略規劃、商業分析、A/B 測試與 AI 應用的實務經驗分享。'

  const seo = buildPageSeo({
    siteUrl,
    pageUrl: 'index.html',
    fallbackDescription: homeDescription,
  })

  log.info('Render home page')
  const html = renderer.render('index', {
    siteMeta,
    seo,
    pageTitle: '董建祺 (Jackie Tung) | 數據策略與AI應用專家',
    structuredData: serializeStructuredData(
      buildHomeStructuredData(seo.canonicalUrl, siteMeta.title, seo.description)
    ),
  })
  fs.writeFileSync(indexPath, html, { encoding: 'utf-8' })

  siteMeta.tagMap.forEach((pageMetas, tagVal) => {
    log.info(`Render tag "${tagVal}"`)
    const html = renderer.render('tag', {
      siteMeta,
      tagName: tagVal,
      pages: pageMetas,
      pageTitle: `#${tagVal} | ${siteMeta.title}`,
      seo: buildPageSeo({
        siteUrl,
        pageUrl: `tag/${tagVal}.html`,
        fallbackDescription: `標籤為 #${tagVal} 的相關文章`,
      }),
    })
    fs.writeFileSync(`${config.tagDir}/${tagVal}.html`, html, {
      encoding: 'utf-8',
    })
  })
}

/** schema.org data that ties the site and Jackie's profiles to one person. */
function buildHomeStructuredData(
  homeUrl: string,
  siteName: string,
  description: string
): Record<string, unknown> {
  const personId = `${homeUrl}#person`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: '董建祺',
        alternateName: ['Jackie Tung', 'Chien-Chi Tung'],
        url: homeUrl,
        image: `${homeUrl}img/jackie.png`,
        jobTitle: '數位成長分析師',
        description,
        knowsAbout: [
          '數據分析',
          '數據策略',
          '商業分析',
          'A/B 測試',
          'AI 應用',
          '數位成長',
        ],
        sameAs: [
          'https://www.linkedin.com/in/chien-chi-tung/',
          'https://github.com/chienchitung',
          'https://www.jtdatastoryteller.com/',
          'https://www.threads.com/@jt.datastoryteller',
          'https://www.instagram.com/jt.datastoryteller',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${homeUrl}#website`,
        name: siteName,
        url: homeUrl,
        inLanguage: 'zh-TW',
        publisher: { '@id': personId },
      },
    ],
  }
}

/** JSON for an inline <script>; escape "<" so text cannot close the tag. */
function serializeStructuredData(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
