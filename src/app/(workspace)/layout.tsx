import type { ReactNode } from 'react'

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="work-shell">
      <div className="app-shell flex flex-col">{children}</div>
    </div>
  )
}
