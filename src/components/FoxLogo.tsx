import { tokens } from '../theme'

interface FoxLogoProps {
  size?: number
  /** Accessible name; omit when the logo sits next to visible text. */
  title?: string
}

/** Geometric fox head. Keep in sync with public/favicon.svg. */
export function FoxLogo({ size = 36, title }: FoxLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* head + ears */}
      <path d="M6 4 L24 20 H40 L58 4 L56 32 L32 60 L8 32 Z" fill={tokens.orangeBright} strokeLinejoin="round" />
      {/* inner ears */}
      <path d="M12 13 L21 21 L14 26 Z" fill={tokens.orangeDark} />
      <path d="M52 13 L43 21 L50 26 Z" fill={tokens.orangeDark} />
      {/* white cheeks and muzzle */}
      <path d="M8 32 L25 36 L32 60 Z" fill={tokens.white} />
      <path d="M56 32 L39 36 L32 60 Z" fill={tokens.white} />
      {/* eyes */}
      <circle cx="23" cy="30" r="2.6" fill={tokens.ink} />
      <circle cx="41" cy="30" r="2.6" fill={tokens.ink} />
      {/* nose */}
      <path d="M28.5 54 H35.5 L32 59 Z" fill={tokens.ink} />
    </svg>
  )
}
