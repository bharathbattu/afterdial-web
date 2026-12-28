import { useEffect, useRef, useState } from 'react'
import { Captions, Pause, Phone, Play, RotateCcw, Video, Volume2, VolumeX } from 'lucide-react'
import { media } from '../config/media'
import { cues } from '../config/transcript'
import { Photo } from './Shared'
import { Action } from './Conversion'

type Stage = 'incoming' | 'declined' | 'loading' | 'playing' | 'paused' | 'ended' | 'failed'

export function playSample(el: HTMLMediaElement, failed: () => void) {
  document.querySelectorAll<HTMLMediaElement>('video, audio').forEach(other => {
    if (other !== el) other.pause()
  })
  // Assign synchronously inside the gesture so mobile Safari can play with sound.
  if (!el.getAttribute('src')) el.src = media.sample
  void el.play().catch(error => {
    if (error.name !== 'AbortError') failed()
  })
}

export function CallPreview({ hero = false }: { hero?: boolean }) {
  const [stage, setStage] = useState<Stage>('incoming')
  const [muted, setMuted] = useState(false)
  const [captions, setCaptions] = useState(true)
  const [caption, setCaption] = useState('')
  const video = useRef<HTMLVideoElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const keyboardAction = useRef(false)
  const active = stage === 'playing' || stage === 'paused'
  const busy = stage === 'loading'
  const failed = () => setStage('failed')

  useEffect(() => {
    if (busy || !keyboardAction.current) return
    if (document.activeElement === document.body) {
      panel.current?.querySelector('button')?.focus({preventScroll: true})
    }
    keyboardAction.current = false
  }, [stage, busy])

  useEffect(() => {
    const el = video.current!
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !el.paused) el.pause()
    })
    observer.observe(el)
    const hide = () => { if (document.hidden) el.pause() }
    document.addEventListener('visibilitychange', hide)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', hide)
      el.pause()
    }
  }, [])

  function play() {
    const el = video.current!
    if (stage === 'failed') el.removeAttribute('src')
    if (stage !== 'paused') setStage('loading')
    playSample(el, failed)
  }
  function syncCaption() {
    const t = video.current!.currentTime
    setCaption(cues.find(c => t >= c.start && t < c.end)?.text ?? '')
  }
  function transport() {
    if (stage === 'playing') video.current!.pause()
    else play()
  }
  return <div ref={panel} className={hero ? 'call-preview' : 'clip-preview'}
    onClickCapture={event => { keyboardAction.current = event.detail === 0 }}
    id={hero ? 'sample' : undefined} data-playing={active || busy} data-stage={stage}>
    {hero && <>
      <div className="hardware" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="island" aria-hidden="true" />
    </>}
    <div className="screen">
      <Photo asset={media.poster} eager={hero} alt="Prashu’s AI-generated portrait at age 70"
        sizes="(max-width: 760px) 275px, 330px" className="poster" />
      <video ref={video} playsInline muted={muted} preload="none"
        aria-label="Prashu’s sample AI video call at age 70"
        onPlaying={() => { syncCaption(); setStage('playing') }}
        onPause={e => { if (!e.currentTarget.ended && !e.currentTarget.error) setStage('paused') }}
        onEnded={() => setStage('ended')} onError={failed} onTimeUpdate={syncCaption}>
        {(active || busy) && <track kind="captions" srcLang="en" label="English" src={media.captions} />}
      </video>
      <div className="shade" />
      {hero && stage === 'incoming' && <>
        <div className="caller">
          <strong>Prashu</strong>
          <span>Age 70</span>
          <p className="items-center gap-1.5"><Video size={16} /> Incoming video call…</p>
        </div>
        <div className="answers">
          <button onClick={() => setStage('declined')} aria-label="Decline sample call">
            <span className="decline"><Phone fill="currentColor" /></span>Decline
          </button>
          <button onClick={play} aria-label="Answer sample call">
            <span className="answer"><Video fill="currentColor" /></span>Answer
          </button>
        </div>
      </>}
      {!hero && stage === 'incoming' && <button className="clip-play" onClick={play} aria-label="Play sample video">
        <Play fill="currentColor" />
      </button>}
      {busy && <div className="end-screen opening-sample" role="status">Opening sample…</div>}
      {active && <>
        {captions && caption && <div className="caption"><span key={caption}>{caption}</span></div>}
        <div className="player-controls">
          <button onClick={transport} aria-label={stage === 'playing' ? 'Pause sample' : 'Resume sample'}>
            {stage === 'playing' ? <Pause /> : <Play />}
          </button>
          <button aria-label="Captions" aria-pressed={captions} onClick={() => setCaptions(!captions)}>
            <Captions />
          </button>
          <button aria-label={muted ? 'Unmute sample' : 'Mute sample'} onClick={() => setMuted(!muted)}>
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        </div>
      </>}
      {!hero && stage === 'ended' && <div className="replay-screen">
        <strong>Take this moment with you.</strong>
        <button onClick={play} aria-label="Replay sample video">
          <Photo asset={media.replay} sizes="250px" alt="" />
          <span className="pill"><RotateCcw size={18} /> Replay call</span>
        </button>
      </div>}
      {((hero && stage === 'ended') || stage === 'declined' || stage === 'failed') &&
        <div className="end-screen">
          <p role="status">{stage === 'ended' ? 'Call ended' : stage === 'declined' ? 'Call declined' : 'Couldn’t play the sample.'}</p>
          {stage === 'declined'
            ? <button onClick={() => setStage('incoming')}><RotateCcw /> Restart sample</button>
            : <button onClick={play}><RotateCcw /> {stage === 'ended' ? 'Replay' : 'Try again'}</button>}
          {stage === 'ended' && hero && <Action />}
        </div>}
    </div>
  </div>
}
