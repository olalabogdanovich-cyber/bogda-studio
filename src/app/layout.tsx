import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Cormorant_Garamond, Manrope } from 'next/font/google'
import { ActivityProvider } from '@/components/activity'
import { themeScript } from '@/components/ui/theme'
import { themeColors } from '@/lib/workspace/theme'
import './globals.css'

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  preload: false,
})
const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  preload: false,
})
const bodoni = Bodoni_Moda({
  variable: '--font-bodoni-moda',
  subsets: ['latin', 'latin-ext'],
  axes: ['opsz'],
  style: 'normal',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  title: 'BOGDA',
  description: 'Приватная CRM для nail-студии',
  applicationName: 'BOGDA',
  appleWebApp: { capable: true, title: 'BOGDA', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: themeColors.light },
    { media: '(prefers-color-scheme: dark)', color: themeColors.dark },
  ],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // data-theme ставит themeScript до гидратации, поэтому атрибут может отличаться от SSR.
    <html
      lang="ru"
      className={`${cormorant.variable} ${manrope.variable} ${bodoni.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ActivityProvider>{children}</ActivityProvider>
      </body>
    </html>
  )
}
