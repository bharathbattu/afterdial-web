import { SOCIAL } from '../config/site'
import { Brand } from './Shared'

function profileLink(label: string, url: string) {
  const pattern = label === 'Instagram'
    ? /^https:\/\/(?:www\.)?instagram\.com\/([\w.]+)\/?(?:[?#].*)?$/i
    : /^https:\/\/(?:www\.)?tiktok\.com\/@([\w.]+)\/?(?:[?#].*)?$/i
  const handle = url.match(pattern)?.[1]
  if (!handle || /^(example|placeholder|your_?(handle|username))$/i.test(handle)) return null
  return <a key={label} href={url}>{label}</a>
}

export function Footer() {
  return <footer className="wrap footer">
    <Brand />
    <nav className="flex flex-wrap gap-x-7" aria-label="Footer">
      <a href="/overview">Overview</a>
      <a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      <a href="/support">Support</a>
      {Object.entries(SOCIAL).map(([label, url]) => profileLink(label, url.trim()))}
    </nav>
    <small>© Afterdial · AI-generated fictional calls for personal reflection · For adults 18+</small>
  </footer>
}
