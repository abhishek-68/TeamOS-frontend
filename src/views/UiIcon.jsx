export default function UiIcon({ name, size = 16, className = '' }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.85',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: className ? `tos-ui-icon ${className}` : 'tos-ui-icon',
    'aria-hidden': 'true',
  }

  switch (name) {
    case 'kanban':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M9 4v16M15 4v11M9 12h6" />
        </svg>
      )
    case 'check-square':
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
          <path d="m8.5 12 2.4 2.4 4.8-4.8" />
        </svg>
      )
    case 'message-square':
      return (
        <svg {...props}>
          <path d="M21 15a2.5 2.5 0 0 1-2.5 2.5H8l-4.5 3.5V6.5A2.5 2.5 0 0 1 6 4h12.5A2.5 2.5 0 0 1 21 6.5Z" />
        </svg>
      )
    case 'activity':
      return (
        <svg {...props}>
          <path d="M3 12h4l2.8-6.5L14.2 18.5 17 12h4" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...props}>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
          <path d="M8 3v4M16 3v4M3.5 10h17" />
        </svg>
      )
    case 'file-text':
      return (
        <svg {...props}>
          <path d="M14 3.5H7A2.5 2.5 0 0 0 4.5 6v12A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5V9Z" />
          <path d="M14 3.5V9h5.5M8.5 13h7M8.5 16.5h5" />
        </svg>
      )
    case 'teampilot':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#C6A778" stroke="none" />
          <path
            d="M12 4.8 L14.4 9.6 L19.2 12 L14.4 14.4 L12 19.2 L9.6 14.4 L4.8 12 L9.6 9.6 Z"
            fill="#20231F"
            stroke="none"
          />
        </svg>
      )
    case 'sparkles':
      return (
        <svg {...props}>
          <path d="M12 3 13.9 8.1 19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />
          <path d="M19 3.5v3M20.5 5h-3M5 17.5v2.5M6.25 18.75h-2.5" />
        </svg>
      )
    case 'users':
      return (
        <svg {...props}>
          <circle cx="9.5" cy="8" r="3" />
          <path d="M3.5 19v-1a5.5 5.5 0 0 1 12 0v1" />
          <path d="M16.5 6.5a2.5 2.5 0 0 1 0 5M20.5 19v-1a4.5 4.5 0 0 0-3-4.2" />
        </svg>
      )
    case 'user':
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
        </svg>
      )
    case 'bell':
      return (
        <svg {...props}>
          <path d="M18 15.5H6l1.4-2.2V10a4.6 4.6 0 0 1 9.2 0v3.3Z" />
          <path d="M10.2 18.5a2 2 0 0 0 3.6 0" />
        </svg>
      )
    case 'logout':
      return (
        <svg {...props}>
          <path d="M10 19H5.5A2 2 0 0 1 3.5 17V7A2 2 0 0 1 5.5 5H10" />
          <path d="M15.5 16l4.5-4-4.5-4M20 12H9" />
        </svg>
      )
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      )
    case 'refresh':
      return (
        <svg {...props}>
          <path d="M20 6v5h-5" />
          <path d="M4 18v-5h5" />
          <path d="M6.5 9A7 7 0 0 1 19 8.5L20 11M17.5 15A7 7 0 0 1 5 15.5L4 13" />
        </svg>
      )
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 3.5 19 6.5v5.5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6.5Z" />
          <path d="m9.5 12 1.8 1.8 3.6-3.8" />
        </svg>
      )
    case 'layers':
      return (
        <svg {...props}>
          <path d="m12 4 8.5 4.5L12 13 3.5 8.5Z" />
          <path d="m3.5 12.5 8.5 4.5 8.5-4.5" />
          <path d="m3.5 16.5 8.5 4.5 8.5-4.5" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...props}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      )
    case 'edit':
      return (
        <svg {...props}>
          <path d="M14.5 5.5 18.5 9.5 9 19H5v-4Z" />
        </svg>
      )
    case 'trash':
      return (
        <svg {...props}>
          <path d="M4.5 7h15M9.5 4h5M7 7l1 13h8l1-13" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      )
    case 'bar-chart':
      return (
        <svg {...props}>
          <path d="M4 20h16" />
          <rect x="6" y="12" width="3.2" height="5.5" rx="0.8" />
          <rect x="10.4" y="7.5" width="3.2" height="10" rx="0.8" />
          <rect x="14.8" y="4.5" width="3.2" height="13" rx="0.8" />
        </svg>
      )
    case 'eye':
      return (
        <svg {...props}>
          <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      )
    case 'chevron-left':
      return (
        <svg {...props}>
          <path d="M15 18l-6-6 6-6" />
        </svg>
      )
    case 'chevron-right':
      return (
        <svg {...props}>
          <path d="M9 18l6-6-6-6" />
        </svg>
      )
    default:
      return null
  }
}
