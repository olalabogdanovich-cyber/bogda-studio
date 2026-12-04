import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'BOGDA',
    short_name: 'BOGDA',
    description: 'Приватная CRM для nail-студии',
    lang: 'ru',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#fcf8f6',
    theme_color: '#773c53',
    icons: [
      { src: '/icon1', sizes: '192x192', type: 'image/png' },
      { src: '/icon', sizes: '512x512', type: 'image/png' },
    ],
  }
}
