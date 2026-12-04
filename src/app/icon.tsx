import { appIcon } from '@/components/app-icon'

export const size = { width: 512, height: 512 }
export const contentType = 'image/png'

export default function Icon() {
  return appIcon(size.width)
}
