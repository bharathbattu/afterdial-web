import { useEffect, useRef } from 'react'
import { media } from '../config/media'
import { introLines } from '../config/site'
import { Brand, Signal } from './Shared'
import { Action, Conversion } from './Conversion'
import { CallPreview } from './CallPreview'

export function Header() {
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const update = () => header.current?.toggleAttribute('data-scrolled', window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return <header className="page-header" ref={header}>
    <div className="wrap flex items-center justify-between">
      <Brand /><Action />
    </div>
  </header>
}

export function Hero() {
  return <section className="opening relative isolate" id="top">
    <div className="horizon" aria-hidden="true">
      <img src={media.mountains.ridge} alt="" />
      <svg viewBox="0 0 1440 180" preserveAspectRatio="none" fill="none">
        <path d="M-40 174 Q720 -86 1480 174" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
    <div className="wrap hero">
      <div className="hero-copy">
        <div className="eyebrow inline-flex items-center gap-3"><Signal />A call across time</div>
        <h1>Your future self<br /><em>is <span className="calling">calling<span>.</span>
          <svg aria-hidden="true" viewBox="0 0 260 17" preserveAspectRatio="none">
            <path pathLength="1" d="M3 14Q120 -5 256 9" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" />
          </svg>
        </span></em></h1>
        <p className="intro">{introLines[0]} <span>{introLines[1]}</span></p>
        <Conversion area="hero" />
      </div>
      <figure className="portal">
        <svg aria-hidden="true" className="orbit" viewBox="0 0 840 840" fill="none">
          <g className="sonar">
            <circle cx="420" cy="420" r="396" />
            <circle cx="420" cy="420" r="396" />
          </g>
          <circle cx="420" cy="420" r="326" />
          <circle cx="420" cy="420" r="396" opacity=".44" />
          <circle cx="139" cy="255" r="5.5" className="point" />
          <circle cx="713" cy="563" r="4.5" className="point" />
        </svg>
        <CallPreview hero />
        <figcaption className="inline-flex items-center gap-2">
          <span aria-hidden="true" /> Real sample · AI-generated
        </figcaption>
      </figure>
    </div>
  </section>
}
