import { media } from '../config/media'
import { introLines } from '../config/site'
import { Brand, Signal } from './Shared'
import { Action, Conversion } from './Conversion'
import { CallPreview } from './CallPreview'

export function Hero() {
  return <section className="opening relative isolate" id="top">
    <header className="wrap page-header flex items-center justify-between">
      <Brand /><Action />
    </header>
    <img className="horizon" src={media.mountains.ridge} alt="" />
    <div className="wrap hero">
      <div className="hero-copy">
        <div className="eyebrow inline-flex items-center gap-3"><Signal />A call across time</div>
        <h1>Your future self<br /><em>is <span className="calling">calling.
          <svg aria-hidden="true" viewBox="0 0 260 17" preserveAspectRatio="none">
            <path d="M3 14Q120 -5 256 9" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" />
          </svg>
        </span></em></h1>
        <p className="intro">{introLines[0]} <span>{introLines[1]}</span></p>
        <Conversion area="hero" />
      </div>
      <figure className="portal">
        <svg aria-hidden="true" className="orbit" viewBox="0 0 840 840" fill="none">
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
