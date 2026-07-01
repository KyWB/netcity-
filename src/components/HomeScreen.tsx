import type { Module } from '../types/lesson'
import { useProgressStore } from '../store/progressStore'

interface HomeScreenProps {
  modules: Module[]
  onSelect: (moduleId: string) => void
}

function Badge({ done, label }: { done: boolean; label: string }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
        done ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
      }`}
    >
      {done ? '✓ ' : ''}
      {label}
    </span>
  )
}

export function HomeScreen({ modules, onSelect }: HomeScreenProps) {
  const progress = useProgressStore((s) => s.modules)

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">NetLearn</h1>
        <p className="mt-2 text-slate-600">
          Interactive networking, one module at a time.
        </p>

        <div className="mt-10 flex flex-col gap-4">
          {modules.map((module) => {
            const p = progress[module.id]
            const complete = Boolean(p?.lessonComplete && p?.labComplete)
            const started = Boolean(p?.lessonComplete || p?.labComplete)
            return (
              <button
                key={module.id}
                type="button"
                onClick={() => onSelect(module.id)}
                className="rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-sky-400 hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold text-slate-900">{module.title}</h2>
                  <span className="shrink-0 text-sm font-medium text-sky-600">
                    {complete ? 'Review' : started ? 'Continue' : 'Start'} →
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {module.description}
                </p>
                <div className="mt-4 flex gap-2">
                  <Badge done={Boolean(p?.lessonComplete)} label="Lesson" />
                  <Badge done={Boolean(p?.labComplete)} label="Lab" />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
