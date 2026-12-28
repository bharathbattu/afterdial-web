import { useRef, useState } from 'react'
import { ArrowRight, Clock3, Infinity as Loop, LockKeyhole, Pause, Play } from 'lucide-react'
import { agePortraits, media } from '../config/media'
import { quote } from '../config/transcript'
import { CallPreview, playSample } from './CallPreview'
import { Photo, Signal } from './Shared'

function Segments<T extends string | number>({ label, options, value, onChange }: {
  label: string
  options: T[]
  value: T
  onChange: (option: T) => void
}) {
  return <div className="toggle" role="group" aria-label={label}>
    <span aria-hidden="true" style={{
      width: 100 / options.length + '%',
      transform: `translateX(${options.indexOf(value) * 100}%)`,
    }} />
    {options.map(option => <button key={option} aria-pressed={option === value} onClick={() => onChange(option)}>
      {typeof option === 'number' ? 'Age ' : ''}{option}
    </button>)}
  </div>
}

export function AgeComparison({ ages }: { ages: number[] }) {
  const [age, setAge] = useState(ages.includes(70) ? 70 : ages[0])
  return <section className="wrap section split comparison" id="how">
    <div className="section-copy">
      <h2>How far ahead<br /><em>would you like to go?</em></h2>
      <p>Choose 50, 70, or 90. Take one selfie and share what’s happening in your life right now.</p>
      <p>Afterdial imagines you at that age and turns your story into a personal video message.</p>
      {ages.length > 1 && <Segments label="Preview an age" options={ages} value={age} onChange={setAge} />}
    </div>
    <div className="portraits">
      <figure>
        <Photo asset={media.today} alt="Prashu’s original selfie" sizes="(max-width: 760px) 40vw, 250px" />
        <figcaption>Today</figcaption>
      </figure>
      <ArrowRight aria-hidden="true" />
      <figure key={age}>
        {age === 70 ? <Photo asset={media.poster} alt="Prashu’s generated portrait at 70"
          sizes="(max-width: 760px) 40vw, 250px" /> :
          <picture><img src={agePortraits[age]} alt={'Prashu’s generated portrait at ' + age} /></picture>}
        <figcaption>Age {age}</figcaption>
      </figure>
    </div>
  </section>
}

export function FutureMessage() {
  const audio = useRef<HTMLAudioElement>(null)
  const [state, setState] = useState<'idle'|'playing'|'error'>('idle')
  const playing = state === 'playing'
  function toggle() {
    if (playing) audio.current!.pause()
    else playSample(audio.current!, () => setState('error'))
  }
  return <section className="message section text-center relative isolate">
    <img src={media.mountains.mist} width="600" height="260" loading="lazy" alt="" className="mist" />
    <div className="wrap">
      <h2>It’s what they say<br /><em>that stays with you.</em></h2>
      <p className="story-intro">Prashu shared his love of games and his dream of a happy life with family and friends.</p>
      <blockquote><span>“</span>{quote}<span>”</span></blockquote>
      <div className="eyebrow">Prashu at 70 · AI-generated</div>
      <audio ref={audio} preload="none" onPlaying={() => setState('playing')}
        onPause={() => setState('idle')} onEnded={() => setState('idle')} />
      <button type="button" className="listen inline-flex items-center gap-3" onClick={toggle} data-playing={playing}>
        {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        <span key={state} className="listen-label">{playing ? 'Pause call' : 'Hear the call'}</span> <Signal />
      </button>
      <p role="status" className="audio-status">{state === 'error' && 'Audio unavailable. Please try again.'}</p>
    </div>
  </section>
}

function ChallengeCard() {
  return <div className="challenge">
    <header className="flex justify-between items-center">
      <span className="inline-flex items-center gap-1"><Loop size={23} /> AFTERDIAL</span>
      <span>FUTURE SELF CHALLENGE</span>
    </header>
    <div className="card-photo">
      <Signal />
      <Photo asset={media.today} sizes="118px" alt="Prashu" />
      <Signal />
      <span>AGE 70</span>
    </div>
    <strong>Just hung up<br /> with me at 70.</strong>
    <em>Still sitting with what they told me.</em>
    <div className="badges flex gap-2 justify-center">
      <span><Clock3 /> 0:10</span><span><LockKeyhole /> Audio kept private</span>
    </div>
    <div className="prompt">What would yours tell you?</div>
  </div>
}

export function ReplayAndShare() {
  const [format, setFormat] = useState('Card')
  const card = format === 'Card'
  return <section className="wrap section split sharing">
    <div className="section-copy">
      <h2>Some calls are<br />worth <em>hearing again.</em></h2>
      <p>Replay recent calls from your private inbox, save them to your camera roll, or share a moment from your future.</p>
      <Photo className="inbox" asset={media.inbox} alt="Prashu’s private inbox with a call ready to replay" sizes="370px" />
      <p className="retention">Calls stay in your inbox for up to 30 days.</p>
    </div>
    <div className="share-demo text-center">
      <h3>Future Self Challenge</h3>
      <Segments label="Sharing format" options={['Card', 'Video']} value={format} onChange={setFormat} />
      <div className="share-frame">{card ? <ChallengeCard /> : <CallPreview />}</div>
      <p className="fine" aria-live="polite">
        <span key={card ? 'card' : 'video'}>{card ? 'Share the card without audio.' : 'Export the full 9:16 video with audio.'}</span>
      </p>
    </div>
  </section>
}
