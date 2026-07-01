import { useState } from 'react'
import type {
  InteractionBlock as InteractionBlockContent,
  MultipleChoiceInteraction,
  MultipleChoiceOption,
} from '../../../types/lesson'

interface InteractionBlockProps {
  block: InteractionBlockContent
  onCorrect: () => void
}

// Only multiple-choice is implemented for now. Other interaction kinds arrive
// with their own sessions; render an explicit placeholder until then.
export function InteractionBlock({ block, onCorrect }: InteractionBlockProps) {
  if (block.interaction.kind === 'multiple-choice') {
    return (
      <MultipleChoice interaction={block.interaction} onCorrect={onCorrect} />
    )
  }
  return (
    <div className="mx-auto max-w-2xl rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
      This interaction type ({block.interaction.kind}) is not available yet.
    </div>
  )
}

interface MultipleChoiceProps {
  interaction: MultipleChoiceInteraction
  onCorrect: () => void
}

function optionClasses(
  option: MultipleChoiceOption,
  selectedId: string | null,
): string {
  const base =
    'w-full rounded-xl border p-4 text-left transition disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500'
  if (option.id !== selectedId) {
    return `${base} border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50`
  }
  if (option.correct) {
    return `${base} border-emerald-500 bg-emerald-50`
  }
  return `${base} border-rose-400 bg-rose-50`
}

function MultipleChoice({ interaction, onCorrect }: MultipleChoiceProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [solved, setSolved] = useState(false)

  const selected = interaction.options.find((o) => o.id === selectedId) ?? null

  function handleSelect(option: MultipleChoiceOption) {
    if (solved) return
    setSelectedId(option.id)
    if (option.correct) {
      setSolved(true)
      onCorrect()
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <p className="mb-6 text-lg font-medium leading-relaxed text-slate-900">
        {interaction.prompt}
      </p>

      <div className="grid gap-3">
        {interaction.options.map((option) => (
          <button
            key={option.id}
            type="button"
            disabled={solved}
            onClick={() => handleSelect(option)}
            className={optionClasses(option, selectedId)}
          >
            <span className="text-base text-slate-800">{option.label}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className={`mt-5 rounded-lg p-4 text-sm leading-relaxed ${
            selected.correct
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-rose-50 text-rose-800'
          }`}
        >
          <span className="font-semibold">
            {selected.correct ? 'Correct. ' : 'Not quite. '}
          </span>
          {selected.explanation}
        </div>
      )}
    </div>
  )
}
