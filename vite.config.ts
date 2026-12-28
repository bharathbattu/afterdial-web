import { existsSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import QRCode from 'qrcode'
import { APP_ID, APP_LIVE, STORE_URL, siteTitle, description } from './src/config/site.ts'
import { agePortraits, media } from './src/config/media.ts'
import { webVTT } from './src/config/transcript.ts'

const documents = ['overview', 'privacy', 'terms', 'support']
function documentLayout(html: string, page: string, base: string) {
  const url = base + '/' + page
  const links = documents.map(name =>
    `<a href="/${name}"${name === page ? ' aria-current="page"' : ''}>${name[0].toUpperCase() + name.slice(1)}</a>`
  ).join('')
  const brand = `<a class="brand inline-flex items-center" href="/" aria-label="Afterdial home">
    <img width="43" height="43" src="${media.icon}" alt="">Afterdial</a>`
  return html.replace('<!--document-meta-->', `<link rel="canonical" href="${url}">
    <link rel="icon" href="${media.favicon}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Afterdial">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${base + media.social}">`)
    .replace('<!--document-header-->', `<header class="page-header">
      <div class="wrap flex items-center justify-between">${brand}
        <nav class="doc-tabs" aria-label="Legal and support">${links}</nav>
      </div>
    </header>`)
    .replace('<!--document-footer-->', `<footer class="wrap footer">${brand}
      <nav class="flex flex-wrap gap-x-7" aria-label="Footer">${links}</nav>
      <small>© Afterdial · AI-generated fictional calls for personal reflection · For adults 18+</small>
    </footer>`)
}

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const base = new URL(env.SITE_URL || env.CF_PAGES_URL || 'https://afterdial-web.pages.dev').origin
  const ages = Object.keys(agePortraits).filter(age => existsSync('public' + agePortraits[+age]))
  const generated = new Map([[media.captions, webVTT()]])
  if (APP_LIVE) {
    generated.set(media.qr, await QRCode.toString(STORE_URL, {
      type: 'svg', errorCorrectionLevel: 'M', margin: 4, color: {dark: '#0a0a0d'},
    }))
  }
  const meta = [
    '<title>' + siteTitle + '</title>',
    '<link rel="canonical" href="' + base + '/">',
    '<link rel="icon" href="' + media.favicon + '" type="image/png">',
    '<link rel="apple-touch-icon" href="' + media.icon + '">',
    ...Object.entries({
      description,
      'og:type': 'website', 'og:site_name': 'Afterdial', 'og:locale': 'en_US',
      'og:url': base + '/', 'og:title': siteTitle, 'og:description': description,
      'og:image': base + media.social, 'og:image:type': 'image/png',
      'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': siteTitle,
      'twitter:card': 'summary_large_image', 'twitter:title': siteTitle,
      'twitter:description': description, 'twitter:image': base + media.social,
      'twitter:image:alt': siteTitle,
      ...(APP_LIVE ? { 'apple-itunes-app': 'app-id=' + APP_ID } : {}),
    }).map(([name, content]) =>
      '<meta ' + (name.startsWith('og:') ? 'property' : 'name') +
      '="' + name + '" content="' + content + '">'),
  ].join('\n    ')
  return {
    build: {
      license: { fileName: 'licenses/dependencies.md' },
      rolldownOptions: { input: ['index.html', ...documents.map(name => name + '.html')] },
    },
    plugins: [react(), tailwindcss(), {
      name: 'afterdial-static-assets',
      transformIndexHtml(html, ctx) {
        const page = ctx.path.slice(1).replace(/\.html$/, '')
        if (documents.includes(page)) return documentLayout(html, page, base)
        return html.replace('<!--site-meta-->', meta).replace('__AGES__', ages.join(','))
      },
      generateBundle() {
        for (const [path, source] of generated) {
          this.emitFile({ type: 'asset', fileName: path.slice(1), source })
        }
      },
      configureServer(server) {
        for (const [path, source] of generated) {
          server.middlewares.use(path, (_req, res) => {
            res.setHeader('Content-Type', path.endsWith('.svg') ? 'image/svg+xml' : 'text/vtt')
            res.end(source)
          })
        }
      },
    } satisfies Plugin],
    server: { fs: { deny: ['**/.env*', '**/*.{crt,pem}', '**/.git/**', '**/assets-raw/**', '**/.qa/**'] } },
  }
})
