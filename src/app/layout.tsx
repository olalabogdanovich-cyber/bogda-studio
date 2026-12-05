import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Geist, Manrope } from 'next/font/google'
import { ActivityProvider } from '@/components/activity'
import { themeScript } from '@/components/ui/theme'
import './globals.css'

const geist = Geist({ variable: '--font-geist-sans', subsets: ['latin', 'cyrillic'] })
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
    { media: '(prefers-color-scheme: light)', color: '#f6f1ee' },
    { media: '(prefers-color-scheme: dark)', color: '#351019' },
  ],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // data-theme ставит themeScript до гидратации, поэтому атрибут может отличаться от SSR.
    <html
      lang="ru"
      className={`${geist.variable} ${cormorant.variable} ${manrope.variable} antialiased`}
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
