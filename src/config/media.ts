function image(name: string, small: number, large: number, height: number) {
  const file = '/media/' + name + '-'
  return {
    src: file + large + '.webp', width: large, height,
    sources: (format: 'webp' | 'avif') =>
      [small, large].map(w => file + w + '.' + format + ' ' + w + 'w').join(', '),
  }
}
export type ImageAsset = ReturnType<typeof image>
export const media = {
  icon: '/media/app-icon.png',
  favicon: '/media/favicon.png',
  social: '/og-image.png',
  qr: '/media/app-store.svg',
  sample: '/media/sample-call.mp4',
  captions: '/media/sample-call.vtt',
  poster: image('prashu-70', 360, 576, 976),
  today: image('today', 180, 358, 391),
  inbox: image('inbox', 360, 590, 382),
  replay: image('replay', 320, 514, 300),
  mountains: {
    dome: '/artwork/mountain-dome.png',
    mist: '/artwork/mountain-header-mist.png',
    ridge: '/artwork/mountain-footer.png',
  },
}

// The build enables only ages with a real file. Add the matching portrait and rebuild.
export const agePortraits: Record<number, string> = {
  50: '/media/prashu-50.webp',
  70: media.poster.src,
  90: '/media/prashu-90.webp',
}
