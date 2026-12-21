export interface ImagetoolsPicture {
  sources: Record<string, string>
  img: { src: string; w: number; h: number }
}

interface Props {
  picture: ImagetoolsPicture
  width: number
  height: number
  sizes: string
  alt: string
  loading: 'eager' | 'lazy'
  fetchpriority?: 'high' | 'low' | 'auto'
  onClick?: () => void
}

/** AVIF first, WebP as the fallback, each at several widths. */
export function Picture({ picture, sizes, ...img }: Props) {
  return (
    <picture>
      {Object.entries(picture.sources).map(([format, srcset]) => (
        <source key={format} type={'image/' + format} srcset={srcset} sizes={sizes} />
      ))}
      <img src={picture.img.src} decoding="async" {...img} />
    </picture>
  )
}
