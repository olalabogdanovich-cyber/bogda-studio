import type { MetadataRoute } from 'next'
import { themeColors } from '@/lib/workspace/theme'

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
    background_color: themeColors.light,
    theme_color: themeColors.light,
    icons: [
      { src: '/icon1', sizes: '192x192', type: 'image/png' },
      { src: '/icon', sizes: '512x512', type: 'image/png' },
    ],
  }
}
