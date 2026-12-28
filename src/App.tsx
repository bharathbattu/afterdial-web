import { useEffect } from 'react'
import { ArrowUpRight, LockKeyhole, ShieldCheck, Trash2, Video } from 'lucide-react'
import { APP_LIVE } from './config/site'
import { Footer } from './components/Footer'
import { StickyDownloadBar } from './components/Conversion'
import { Header, Hero } from './components/Hero'
import { DownloadCTA } from './components/DownloadCTA'
import { AgeComparison, FutureMessage, ReplayAndShare } from './components/Story'

const privacyRows = [
  [LockKeyhole, 'Private storage', 'Your selfie and calls are stored privately, with access restricted to your signed‑in account.'],
  [Video, 'Clearly labeled AI', 'Calls are AI-generated fiction for personal reflection. They can’t predict your future.'],
  [ShieldCheck, 'Built-in safeguards', 'Crisis safeguards are built in. You can report a call through the in‑app form.'],
  [Trash2, 'Control over your data', 'Delete individual calls in the app, or permanently delete your account and data after confirming.'],
] as const

function PrivacySection() {
  return <section className="privacy">
    <div className="wrap section split">
      <div className="section-copy">
        <h2>Your face.<br />Your story.<br /><em>Your choice.</em></h2>
        <nav className="trust-links" aria-label="Privacy and support">
          <a className="text-link" href="/privacy">Read our Privacy Policy <ArrowUpRight size={16} /></a>
          <a href="/overview">Overview</a>
          <a href="/terms">Terms</a>
          <a href="/support">Support</a>
        </nav>
      </div>
      <dl>
        {privacyRows.map(([Icon, label, text]) => <div className="privacy-row" key={label}>
          <dt><Icon strokeWidth={1.6} />{label}</dt>
          <dd>{text}</dd>
        </div>)}
      </dl>
    </div>
  </section>
}

export function App({ ages }: { ages: number[] }) {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Keep prerendered content visible without JS and reveal each group just once.
    const groups = document.querySelectorAll<HTMLElement>(
      '.section-copy, .portraits, .message .wrap, .share-demo, .privacy-row, .final-icon, .final h2, .final .conversion'
    )
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.setAttribute('data-reveal', 'entered')
        observer.unobserve(target)
      }
    })
    for (const group of groups) {
      if (group.getBoundingClientRect().top < innerHeight) continue
      group.dataset.reveal = 'waiting'
      observer.observe(group)
    }
    return () => observer.disconnect()
  }, [])

  return <>
    <Header />
    <main>
      <Hero />
      <AgeComparison ages={ages} />
      <FutureMessage />
      <ReplayAndShare />
      <PrivacySection />
      <DownloadCTA />
    </main>
    <Footer />
    {APP_LIVE && <StickyDownloadBar />}
  </>
}
