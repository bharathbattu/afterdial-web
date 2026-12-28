import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'
import { media } from '../src/config/media'

const embed = async (file: string, mime = 'image/png') =>
  'data:' + mime + ';base64,' + (await readFile(file)).toString('base64')
const inter = await embed('src/fonts/inter-latin-wght-normal.woff2','font/woff2')
const newsreader = await embed('src/fonts/newsreader-latin-wght-italic.woff2','font/woff2')

async function render() {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'})
  try {
    const page = await browser.newPage({viewport:{width:1200,height:630}})
    const icon = await embed('public' + media.icon)
    const ridge = await embed('public' + media.mountains.ridge)
    await page.setContent(`<style>
      @font-face{font-family:Inter;src:url(${inter});font-weight:100 900}
      @font-face{font-family:Newsreader;src:url(${newsreader});font-weight:200 800;font-style:italic}
      body{margin:0;font-family:Inter;background:#fafafa;color:#0a0a0d;text-align:center}
      header{display:flex;gap:15px;align-items:center;justify-content:center;
      font-size:34px;letter-spacing:-1.5px;font-weight:710;margin:74px auto 58px}
      header img{width:60px;border-radius:14px}
      h1{font-size:106px;line-height:1.05;letter-spacing:-5.5px;font-weight:735;margin:0}
      em{font-family:Newsreader;font-size:126px;letter-spacing:-5px;font-weight:430}
      .ridge,svg{position:absolute;left:0;bottom:0;z-index:-1;width:100%}
      .ridge{opacity:.42;filter:grayscale(1);mask-image:linear-gradient(transparent,#000 35%,black)}
      </style><header><img src="${icon}">Afterdial</header>
      <h1>Your future self<br><em>is calling.</em></h1>
      <img class="ridge" src="${ridge}">
      <svg viewBox="0 0 1200 630" fill="none" stroke="#8eb5f6">
        <circle cx="600" cy="723" r="668" opacity=".42"/><circle cx="600" cy="723" r="701" opacity=".4"/>
        <circle cx="74" cy="311" r="6" fill="#8eb5f6"/><circle cx="1126" cy="311" r="6" fill="#8eb5f6"/>
        <path d="M485 450 Q610 432 780 443" stroke-width="6" stroke-linecap="round"/>
      </svg>`)
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:'public' + media.social})
  } finally { await browser.close() }
}
void render()
