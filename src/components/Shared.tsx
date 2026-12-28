import { media, type ImageAsset } from '../config/media'

export function Photo({ asset, alt, sizes, eager, className }: {
  asset: ImageAsset
  alt: string
  sizes: string
  eager?: boolean
  className?: string
}) {
  return <picture className={className}>
    <source type="image/avif" srcSet={asset.sources('avif')} sizes={sizes} />
    <img src={asset.src} srcSet={asset.sources('webp')} sizes={sizes} alt={alt}
      width={asset.width} height={asset.height} loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'} />
  </picture>
}

export function Brand() {
  return <a className="brand inline-flex items-center" href="#top" aria-label="Afterdial home">
    <img width="43" height="43" src={media.icon} alt="" />
    Afterdial
  </a>
}

export function Signal() {
  return <span className="signal" aria-hidden="true">
    {[5,11,18,9,24,16,7,13,6].map((height, i) =>
      <i key={i} style={{height,animationDelay: i * 75 + 'ms'}} />)}
  </span>
}
