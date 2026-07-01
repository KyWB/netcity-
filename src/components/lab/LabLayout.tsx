import type { ReactNode } from 'react'
import type { Lab } from '../../types/lesson'

interface LabLayoutProps {
  lab: Lab
  left: ReactNode
  center: ReactNode
  right: ReactNode
  onExit?: () => void
}

const LAB_TYPE_LABEL: Record<Lab['type'], string> = {
  build: 'Build Lab',
  troubleshoot: 'Troubleshoot Lab',
  analyze: 'Analyze Lab',
}

// Three-panel lab shell. On screens ≥1024px the panels sit side by side with
// fixed-width rails and a filling center; below that they stack vertically.
export function LabLayout({ lab, left, center, right, onExit }: LabLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-2">
        {onExit && (
          <button
            type="button"
            onClick={onExit}
            className="rounded text-sm font-medium text-slate-500 transition hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            ← Modules
          </button>
        )}
        <span className="text-sm font-semibold text-slate-700">
          {LAB_TYPE_LABEL[lab.type]}
        </span>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="border-b border-slate-200 bg-white lg:w-[280px] lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          {left}
        </aside>

        <main className="flex-1 overflow-hidden">{center}</main>

        <aside className="border-t border-slate-200 bg-white lg:w-[280px] lg:shrink-0 lg:overflow-y-auto lg:border-t-0 lg:border-l">
          {right}
        </aside>
      </div>
    </div>
  )
}
