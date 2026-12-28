import { media } from '../config/media'
import { Conversion } from './Conversion'

export function DownloadCTA() {
  return <section className="final text-center relative isolate" id="get">
    <img className="final-dome" src={media.mountains.dome} width="780" height="456" alt="" loading="lazy" />
    <img className="final-icon" src={media.icon} width="74" height="74" alt="" loading="lazy" />
    <h2>What would you<br /><em>tell yourself today?</em></h2>
    <Conversion area="final" />
  </section>
}
