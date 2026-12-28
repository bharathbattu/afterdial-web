import { APP_LIVE, STORE_URL } from '../config/site'

function AppleMark() {
  return <svg aria-hidden="true" width="24" height="28" viewBox="0 0 24 28" fill="currentColor">
    <path d="M17.47.42a6.32 6.32 0 0 1-1.46 4.64 5.37 5.37 0 0 1-4.27 2.04 6.04 6.04 0 0 1 1.5-4.44A6.43 6.43 0 0 1 17.47.42Z" />
    <path d="M22.02 9.58a6.15 6.15 0 0 0-2.96 5.22 6 6 0 0 0 3.7 5.5 14.72 14.72 0 0 1-1.91 3.9c-1.14 1.66-2.32 3.34-4.19 3.37-1.83.03-2.43-1.08-4.55-1.08-2.1 0-2.78 1.05-4.52 1.11-1.8.07-3.19-1.81-4.33-3.46C.91 20.73-.9 14.52 1.52 10.32a6.8 6.8 0 0 1 5.75-3.49c1.8-.03 3.51 1.21 4.61 1.21 1.1 0 3.17-1.49 5.35-1.27a6.48 6.48 0 0 1 4.79 2.81Z" />
  </svg>
}

function PlayMark() {
  return <svg aria-hidden="true" width="24" height="26" viewBox="0 0 24 26">
    <path fill="#7196C6" d="M1.28.96A2.74 2.74 0 0 0 .5 3v20c0 .84.3 1.53.78 2.04L13.6 13Z" />
    <path fill="#77A994" d="M1.27.97A2.8 2.8 0 0 1 4.65.69L18.3 8.5l-4.93 4.74Z" />
    <path fill="#CC857C" d="M1.27 25.03a2.8 2.8 0 0 0 3.38.28l13.65-7.8-4.93-4.75Z" />
    <path fill="#DBB664" d="m13.22 13 4.84-4.64 4.05 2.32a2.67 2.67 0 0 1 0 4.64l-4.05 2.32Z" />
  </svg>
}

export function StorePills({ notifyTargetId }: { notifyTargetId: string }) {
  function focusSignup() {
    const target = document.getElementById(notifyTargetId)
    target?.focus({ preventScroll: true })
    // Use the page's smooth scrolling preference, including reduced motion.
    target?.scrollIntoView({ block: 'nearest' })
  }

  const apple = <>
    <AppleMark />
    <span>
      <small>{APP_LIVE ? 'Download on the' : 'Coming to the'}</small>
      <strong>App Store</strong>
    </span>
  </>

  return <div className="store-pills">
    {APP_LIVE
      ? <a className="store-pill app-store" href={STORE_URL}>{apple}</a>
      : <button type="button" className="store-pill app-store" aria-controls={notifyTargetId}
          onClick={focusSignup}>{apple}</button>}
    <span className="store-pill google-play" role="group" aria-disabled="true">
      <PlayMark />
      <span>
        <small>COMING SOON</small>
        <strong>Google Play</strong>
      </span>
    </span>
  </div>
}
