import { useId } from 'react'

export default function BrandMark({ className }) {
  const maskId = useId()

  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none">
        <defs>
          <mask id={maskId}>
            <rect width="64" height="64" fill="#FFFFFF" />
            <path
              d="M 46 15.4 L 47.3 18.7 L 50.6 20 L 47.3 21.3 L 46 24.6 L 44.7 21.3 L 41.4 20 L 44.7 18.7 Z"
              fill="#000000"
            />
          </mask>
        </defs>
        <rect x="11" y="13" width="26" height="13" rx="3.8" fill="currentColor" stroke="none" />
        <rect
          x="40"
          y="13"
          width="13"
          height="13"
          rx="3.8"
          fill="#C6A778"
          stroke="none"
          mask={`url(#${maskId})`}
        />
        <rect x="25.5" y="29" width="13" height="23" rx="3.8" fill="currentColor" stroke="none" />
      </svg>
    </span>
  )
}
