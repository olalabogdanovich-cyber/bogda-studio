import type { ReactNode } from 'react'

/** Иконки дизайн-системы: контур 1.75, сетка 24, цвет наследуется от текста. */
function Svg({ size = 24, children }: { size?: number; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      className="ds-icon"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

export type IconProps = { size?: number }

export const HomeIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z" />
  </Svg>
)

export const PersonIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5" />
  </Svg>
)

export const ClockIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Svg>
)

export const MoreIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <circle cx="5.5" cy="12" r="1.25" fill="currentColor" />
    <circle cx="12" cy="12" r="1.25" fill="currentColor" />
    <circle cx="18.5" cy="12" r="1.25" fill="currentColor" />
  </Svg>
)

export const PlusIcon = ({ size = 22 }: IconProps) => (
  <Svg size={size}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
)

export const MinusIcon = ({ size = 20 }: IconProps) => (
  <Svg size={size}>
    <path d="M5 12h14" />
  </Svg>
)

export const ChevronRightIcon = ({ size = 18 }: IconProps) => (
  <Svg size={size}>
    <path d="m9 5.5 6.5 6.5L9 18.5" />
  </Svg>
)

export const ChevronLeftIcon = ({ size = 24 }: IconProps) => (
  <Svg size={size}>
    <path d="M15 5.5 8.5 12l6.5 6.5" />
  </Svg>
)

export const TagIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <path d="M3.5 12V4.5a1 1 0 0 1 1-1H12l8.5 8.5-8.5 8.5z" />
    <circle cx="8" cy="8" r="1.25" />
  </Svg>
)

export const WalletIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <rect x="3" y="5.5" width="18" height="14" rx="2.5" />
    <path d="M3 10h18" />
    <circle cx="16.5" cy="14.75" r="1" fill="currentColor" />
  </Svg>
)

export const RefreshIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
    <path d="M19.5 4.5V9H15" />
  </Svg>
)

export const ExitIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <path d="M14 4.5h4a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-4" />
    <path d="m10 16.5 4.5-4.5L10 7.5M14.5 12H3.5" />
  </Svg>
)

export const TrashIcon = ({ size = 20 }: IconProps) => (
  <Svg size={size}>
    <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.2a1 1 0 0 0 1 .8h7.4a1 1 0 0 0 1-.8L17.5 7" />
  </Svg>
)

export const SearchIcon = ({ size = 20 }: IconProps) => (
  <Svg size={size}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </Svg>
)

export const CalendarIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </Svg>
)

export const CheckIcon = ({ size = 20 }: IconProps) => (
  <Svg size={size}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
)

export const NoteIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <path d="M6 3.5h8.5L19 8v11.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z" />
    <path d="M14 3.5V8h5M8.5 12.5h7M8.5 16h5" />
  </Svg>
)

export const SparkIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
  </Svg>
)

export const AlertIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5v5.5" />
    <circle cx="12" cy="16.25" r="0.75" fill="currentColor" />
  </Svg>
)

export const PercentIcon = ({ size }: IconProps) => (
  <Svg size={size}>
    <path d="M18.5 5.5 5.5 18.5" />
    <circle cx="7.5" cy="7.5" r="2.25" />
    <circle cx="16.5" cy="16.5" r="2.25" />
  </Svg>
)
