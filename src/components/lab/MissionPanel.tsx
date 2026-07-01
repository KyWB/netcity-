import { useState } from 'react'
import type { Objective, ObjectiveResult } from '../../types/lesson'

interface MissionPanelProps {
  scenario: string
  objectives: Objective[]
  // Parallel to `objectives` by index. null = not yet checked (grey).
  results: (ObjectiveResult | null)[]
  hints: string[]
  onReset?: () => void
}

function indicatorClass(result: ObjectiveResult | null): string {
  if (!result) return 'bg-slate-300'
  return result.passed ? 'bg-emerald-500' : 'bg-rose-500'
}

// Collapsible "Need a hint?" disclosure — each hint reveals independently.
function Hint({ text, index }: { text: string; index: number }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-lg border border-slate-200">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-medium text-sky-700"
      >
        <span>Need a hint? ({index + 1})</span>
        <span className="text-slate-400">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <p className="border-t border-slate-100 px-3 py-2 text-sm text-slate-600">
          {text}
        </p>
      )}
    </div>
  )
}

export function MissionPanel({
  scenario,
  objectives,
  results,
  hints,
  onReset,
}: MissionPanelProps) {
  return (
    <div className="flex flex-col gap-6 p-4">
      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Mission
        </h2>
        <p className="text-sm leading-relaxed text-slate-700">{scenario}</p>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Objectives
        </h3>
        <ul className="flex flex-col gap-3">
          {objectives.map((objective, i) => {
            const result = results[i] ?? null
            return (
              <li key={objective.id} className="flex gap-3">
                <span
                  className={`mt-1 h-3 w-3 shrink-0 rounded-full ${indicatorClass(result)}`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm text-slate-700">{objective.description}</p>
                  {result && !result.passed && (
                    <p className="mt-1 text-xs text-rose-600">{result.feedback}</p>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {hints.length > 0 && (
        <section>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
            Hints
          </h3>
          <div className="flex flex-col gap-2">
            {hints.map((hint, i) => (
              <Hint key={i} text={hint} index={i} />
            ))}
          </div>
        </section>
      )}

      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="self-start rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
        >
          Reset lab
        </button>
      )}
    </div>
  )
}
