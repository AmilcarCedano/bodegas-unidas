import { Link } from 'react-router-dom'
import './shared.css'

interface Props {
  readonly to?: string
  readonly className?: string
}

export function LogoMark({ size = 22 }: { readonly size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 4l9 6.5" />
      <path d="M5 9.5V20h14V9.5" />
      <path d="M9.5 20v-5.5h5V20" />
    </svg>
  )
}

export function Logo({ to = '/', className = '' }: Props) {
  return (
    <Link to={to} className={`logo ${className}`}>
      <LogoMark />
      <span>Bodegas Unidas</span>
    </Link>
  )
}
