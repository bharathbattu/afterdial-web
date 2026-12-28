import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Footer } from '../src/components/Footer'
import { SOCIAL } from '../src/config/site'

test('footer keeps overview, legal and support links, and only shows configured social profiles', () => {
  const original = { ...SOCIAL }
  const render = () => renderToStaticMarkup(createElement(Footer))
  try {
    for (const placeholder of ['', '#', 'https://example.com/profile', 'https://instagram.com/example', 'https://www.tiktok.com/@yourhandle']) {
      SOCIAL.Instagram = SOCIAL.TikTok = placeholder
      const html = render()
      assert.doesNotMatch(html, /Instagram|TikTok/)
      assert.match(html, /href="\/privacy"/)
      assert.match(html, /href="\/terms"/)
      assert.ok(html.includes('href="/overview">Overview</a>'))
      assert.ok(html.includes('href="/support">Support</a>'))
    }
    SOCIAL.Instagram = 'https://www.instagram.com/test_profile/'
    SOCIAL.TikTok = 'https://www.tiktok.com/@test_profile'
    const html = render()
    for (const [label, url] of Object.entries(SOCIAL)) {
      assert.ok(html.includes('href="' + url + '">' + label + '</a>'))
    }
  } finally {
    Object.assign(SOCIAL, original)
  }
})
