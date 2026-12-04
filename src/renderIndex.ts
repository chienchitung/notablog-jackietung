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

  log.info('Render home page')
  const html = renderer.render('index', {
    siteMeta,
    seo: buildPageSeo({
      siteUrl,
      pageUrl: 'index.html',
      fallbackDescription: homeDescription,
    }),
  })
  fs.writeFileSync(indexPath, html, { encoding: 'utf-8' })

  siteMeta.tagMap.forEach((pageMetas, tagVal) => {
    log.info(`Render tag "${tagVal}"`)
    const html = renderer.render('tag', {
      siteMeta,
      tagName: tagVal,
      pages: pageMetas,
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
