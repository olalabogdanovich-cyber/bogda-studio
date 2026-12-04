import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import { ActivityProvider } from '@/components/activity'
import './globals.css'

const geist = Geist({ variable: '--font-geist-sans', subsets: ['latin', 'cyrillic'] })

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
    { media: '(prefers-color-scheme: light)', color: '#fcf8f6' },
    { media: '(prefers-color-scheme: dark)', color: '#201719' },
  ],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru" className={`${geist.variable} antialiased`}>
      <body>
        <ActivityProvider>{children}</ActivityProvider>
      </body>
    </html>
  )
}
