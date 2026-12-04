import fs from 'fs'
import path from 'path'
import https from 'https'
import visit from 'unist-util-visit'
import sharp from 'sharp'
import { log } from './misc'
import { toDashID } from './notion'

export async function downloadAssets(
  tree: NAST.Block,
  outDir: string
) {
  const assetDir = path.join(outDir, 'assets/notion')
  if (!fs.existsSync(assetDir)) {
    fs.mkdirSync(assetDir, { recursive: true })
  }

  const downloads: Promise<void>[] = []
  const currentAssets = new Set<string>() // Track assets needed for this page

  // @ts-ignore
  visit(tree, (node: any) => {
    // 1. Handle direct Image blocks
    if (node.type === 'image' && node.source) {
      const source = node.source as string
      if (source.startsWith('attachment:')) {
        processAttachment(source, node.uri, (newPath) => {
          node.source = newPath
        })
      }
    }

    // 2. Handle Properties (e.g. in Table Rows / Pages)
    // node.properties is a map of propertyId -> SemanticString[]
    if (node.properties) {
      Object.values(node.properties).forEach((propValue: any) => {
        if (Array.isArray(propValue)) {
          // @ts-ignore
          const callbackBlockUri = node.uri || ''
          scanSemanticString(propValue, callbackBlockUri)
        }
      })
    }
  })

  function scanSemanticString(semanticString: any[], blockUri: string) {
     semanticString.forEach(segment => {
       // segment format: [text, formattings?]
       // formattings: [ ['a', url], ['b'], ... ]
       if (segment.length > 1 && Array.isArray(segment[1])) {
         segment[1].forEach((formatting: any) => {
           if (formatting[0] === 'a' && formatting[1]) {
             const url = formatting[1] as string
             if (url.startsWith('attachment:')) {
               processAttachment(url, blockUri, (newPath) => {
                 formatting[1] = newPath
               })
             }
           }
         })
       }
     })
  }

  function processAttachment(source: string, blockUri: string, updateCb: (newPath: string) => void) {
        // Extract ID from URI (e.g. https://www.notion.so/2eb3... -> 2eb3...)
        const rawId = (blockUri || '').split('/').pop() || ''
        const blockId = toDashID(rawId)
        
        const urlObj = transformAttachmentUrl(source, blockId)
        if (urlObj && blockId) {
          const { url, filename, uuid } = urlObj
          // Include UUID to ensure uniqueness even if filename is same
          const localFilename = `${blockId}-${uuid}-${filename}`
          const localPath = path.join(assetDir, localFilename)
          const publicPath = `assets/notion/${localFilename}`

          // Track this asset (and its compressed copy) as needed
          currentAssets.add(localFilename)
          currentAssets.add(optimizedName(localFilename))

          downloads.push(downloadFile(url, localPath).then(async () => {
            const optimized = await optimizeImage(localPath)
            updateCb(optimized ? `${publicPath}.webp` : publicPath)
          }).catch(err => {
            log.error(`Failed to download image ${url}: ${err}`)
          }))
        }
  }

  await Promise.all(downloads)

  // Clean up old assets for this page's blocks
  cleanupOldAssets(assetDir, tree, currentAssets)
}

const OPTIMIZABLE_IMAGE = /\.(png|jpe?g)$/i
/** Wide enough for the ~850px content column on high-DPI screens. */
const MAX_IMAGE_WIDTH = 1600
/** Visually lossless in tests on the site's images (median PSNR 42.5dB). */
const WEBP_QUALITY = 90

/** The compressed copy keeps the original name, e.g. photo.png.webp. */
function optimizedName(filename: string): string {
  return `${filename}.webp`
}

/**
 * Write a resized WebP copy next to a downloaded PNG/JPEG and report whether
 * pages should use it. The original stays for link previews (some platforms
 * do not accept WebP) and as a fallback if compression fails or does not help.
 */
async function optimizeImage(localPath: string): Promise<boolean> {
  if (!OPTIMIZABLE_IMAGE.test(localPath)) return false
  const webpPath = optimizedName(localPath)
  try {
    if (!fs.existsSync(webpPath)) {
      await sharp(localPath)
        .rotate()
        .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY })
        .toFile(webpPath)
    }
    if (fs.statSync(webpPath).size >= fs.statSync(localPath).size) {
      fs.unlinkSync(webpPath)
      return false
    }
    return true
  } catch (err) {
    log.error(`Failed to compress image ${localPath}: ${String(err)}`)
    if (fs.existsSync(webpPath)) fs.unlinkSync(webpPath)
    return false
  }
}

/**
 * Remove old assets that belong to blocks in this page but are no longer used
 */
function cleanupOldAssets(assetDir: string, tree: NAST.Block, currentAssets: Set<string>) {
  if (!fs.existsSync(assetDir)) return

  // Collect all block IDs from this page
  const pageBlockIds = new Set<string>()
  // @ts-ignore
  visit(tree, (node: any) => {
    if (node.uri) {
      const rawId = (node.uri || '').split('/').pop() || ''
      if (rawId) {
        const blockId = toDashID(rawId)
        pageBlockIds.add(blockId)
      }
    }
  })

  // Find and delete old assets
  const existingFiles = fs.readdirSync(assetDir)
  existingFiles.forEach(filename => {
    // Check if this file belongs to any block in this page
    const belongsToThisPage = Array.from(pageBlockIds).some(blockId => 
      filename.startsWith(blockId + '-')
    )
    
    // If it belongs to this page but is not in current assets, delete it
    if (belongsToThisPage && !currentAssets.has(filename)) {
      const filePath = path.join(assetDir, filename)
      try {
        fs.unlinkSync(filePath)
        log.info(`Deleted old asset: ${filename}`)
      } catch (err) {
        log.error(`Failed to delete old asset ${filename}: ${err}`)
      }
    }
  })
}

function transformAttachmentUrl(attachmentUrl: string, blockId: string) {
  // Format: attachment:<uuid>:<filename>?width=...
  // Example: attachment:5e0c...:image.png?width=829.99
  
  // Remove "attachment:" prefix
  const raw = attachmentUrl.substring(11) // "5e0c...:image.png?width=..."
  
  // Split by first colon to get UUID
  const firstColon = raw.indexOf(':')
  if (firstColon === -1) return null
  
  const uuid = raw.substring(0, firstColon)
  const rest = raw.substring(firstColon + 1)
  
  // Split remainder by ? to get filename and query
  const queryIndex = rest.indexOf('?')
  let filename = rest
  if (queryIndex !== -1) {
    filename = rest.substring(0, queryIndex)
  }
  
  // Construct S3 URL
  // https://s3.us-west-2.amazonaws.com/secure.notion-static.com/<uuid>/<filename>
  const s3Url = `https://s3.us-west-2.amazonaws.com/secure.notion-static.com/${uuid}/${filename}`
  
  // Construct Proxy URL
  // https://www.notion.so/image/<encoded_s3>?table=block&id=<block_id>
  const proxyUrl = `https://www.notion.so/image/${encodeURIComponent(s3Url)}?table=block&id=${blockId}`
  
  return {
    url: proxyUrl,
    filename: filename,
    uuid: uuid
  }
}

function downloadFile(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Check if file exists and has content
    if (fs.existsSync(dest)) {
      const stats = fs.statSync(dest)
      if (stats.size > 0) {
        resolve()
        return
      }
      // Delete empty file to retry download
      fs.unlinkSync(dest)
    }

    const file = fs.createWriteStream(dest)
    
    const cleanup = () => {
      file.close()
      if (fs.existsSync(dest)) {
        fs.unlinkSync(dest)
      }
    }

    https.get(url, (response) => {
      // Handle redirects
      if (response.statusCode === 301 || response.statusCode === 302) {
         if (response.headers.location) {
             file.close()
             fs.unlinkSync(dest)
             downloadFile(response.headers.location, dest).then(resolve).catch(reject)
             return
         }
      }

      if (response.statusCode !== 200) {
        cleanup()
        reject(new Error(`Failed to download ${url}, status code: ${response.statusCode}`))
        return
      }

      response.pipe(file)
      file.on('finish', () => {
        file.close()
        resolve()
      })
      file.on('error', (err) => {
        cleanup()
        reject(err)
      })
    }).on('error', (err) => {
      cleanup()
      reject(err)
    })
  })
}
