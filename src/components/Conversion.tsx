import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import { APP_LIVE, STORE_URL, WAITLIST_ENDPOINT } from '../config/site'
import { validEmail } from '../config/email'
import { media } from '../config/media'
import { StorePills } from './StorePills'

export function Action({ className = '' }: { className?: string }) {
  return <a className={'pill ' + className} href={APP_LIVE ? STORE_URL : '#get'}>
    {APP_LIVE ? 'Get Afterdial' : 'Notify me'} <ArrowUpRight size={18} />
  </a>
}

function Signup({ id }: { id: string }) {
  const input = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<'idle' | 'invalid' | 'sending' | 'sent' | 'failed'>('idle')
  const pending = state === 'sending'
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !input.current) return
    const email = input.current.value.trim()
    if (!validEmail(email) || !input.current.validity.valid) {
      setState('invalid')
      input.current.focus()
      return
    }
    setState('sending')
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({email}), signal: controller.signal,
      })
      if (!res.ok || res.headers.get('content-type')?.includes('text/html')) throw Error()
      if (res.headers.get('content-type')?.includes('application/json') &&
          (await res.json())?.ok === false) throw Error()
      setState('sent')
    } catch {
      setState('failed')
    } finally {
      clearTimeout(timeout)
    }
  }
  return <div className="signup">
    {state === 'sent'
      ? <div id={id} tabIndex={-1} className="subscribed flex items-center justify-center gap-2" role="status">
          <Check size={19} /> You’re on the list. We’ll email you at launch.
        </div>
      : <form onSubmit={submit} noValidate aria-label="Get notified at launch" aria-busy={pending}>
          <label className="sr-only" htmlFor={id}>Email address for the launch announcement</label>
          <input ref={input} id={id} type="email" required autoComplete="email" inputMode="email"
            maxLength={254} placeholder="Email address" readOnly={pending}
            aria-invalid={state === 'invalid'} aria-describedby={id + '-message'}
            onChange={() => setState('idle')} />
          <button className="pill" type="submit" disabled={pending}>
            {pending ? 'Joining…' : 'Get notified at launch'}
          </button>
        </form>}
    <div role="status" id={id + '-message'} className="form-message">
      {state === 'invalid' && 'Enter a valid email address.'}
      {state === 'failed' && 'We couldn’t save your email. Please retry.'}
    </div>
  </div>
}

export function Conversion({ area }: { area: 'hero' | 'final' }) {
  const emailId = area + '-email'
  return <div className="conversion" id={area + '-cta'}>
    <div className="store-links">
      <StorePills notifyTargetId={emailId} />
      {APP_LIVE && <figure className="qr items-center gap-2">
        <img width="74" height="74" src={media.qr} alt="QR code for Afterdial on the App Store" />
        <figcaption>Scan with<br />your iPhone</figcaption>
      </figure>}
    </div>
    {!APP_LIVE && <Signup id={emailId} />}
    <p className="fine">{area === 'hero' ? 'First call free' : 'First call free · No card required'}</p>
  </div>
}

export function StickyDownloadBar() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const hero = document.getElementById('hero-cta')!
    const final = document.getElementById('get')!
    const phone = document.getElementById('sample')!
    const sharing = document.querySelector<HTMLElement>('.share-demo')!
    const previewVisible = (el: HTMLElement) => {
      const {top, bottom} = el.getBoundingClientRect()
      return top < innerHeight && bottom > 0
    }
    const update = () => setShow(hero.getBoundingClientRect().bottom <= 0 &&
      final.getBoundingClientRect().top > innerHeight &&
      !(phone.matches('[data-playing=true]') && previewVisible(phone)) &&
      !(sharing.querySelector('[data-playing=true]') && previewVisible(sharing)))
    const observer = new IntersectionObserver(update)
    const attrs = new MutationObserver(update)
    for (const el of [hero, final, phone, sharing]) observer.observe(el)
    attrs.observe(phone, {attributes: true, attributeFilter: ['data-playing']})
    attrs.observe(sharing, {subtree:true, childList:true, attributeFilter:['data-playing']})
    update()
    return () => { observer.disconnect(); attrs.disconnect() }
  }, [])
  return show ? <div className="sticky-download">
    <a className="pill" href={STORE_URL}>View on the App Store <ArrowUpRight size={18} /></a>
  </div> : null
}
