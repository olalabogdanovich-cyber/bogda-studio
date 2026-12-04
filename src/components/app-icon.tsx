import { ImageResponse } from 'next/og'

export function appIcon(width: number) {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#773c53',
        color: '#fff8f8',
        fontSize: width * 0.53,
        fontWeight: 700,
      }}
    >
      B
    </div>,
    { width, height: width },
  )
}
