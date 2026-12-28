import { existsSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import QRCode from 'qrcode'
import { APP_ID, APP_LIVE, STORE_URL, siteTitle, description } from './src/config/site.ts'
import { agePortraits, media } from './src/config/media.ts'
import { webVTT } from './src/config/transcript.ts'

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
    build: { license: { fileName: 'licenses/dependencies.md' } },
    plugins: [react(), tailwindcss(), {
      name: 'afterdial-static-assets',
      transformIndexHtml(html) {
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
