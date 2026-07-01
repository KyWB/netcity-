import { useMemo, useState } from 'react'
import type { Lesson, LessonBlock } from '../../types/lesson'
import { TextBlock } from './blocks/TextBlock'
import { CalculatorBlock } from './blocks/CalculatorBlock'
import { InteractionBlock } from './blocks/InteractionBlock'
import { AnimationBlock } from './blocks/AnimationBlock'
import { BinaryOctetBlock } from './blocks/BinaryOctetBlock'
import { BitBoundaryBlock } from './blocks/BitBoundaryBlock'

interface LessonPlayerProps {
  lesson: Lesson
  onComplete?: () => void
  onExit?: () => void
}

// A block the learner cannot leave until it is solved.
function isGated(block: LessonBlock): boolean {
  return block.type === 'interaction'
}

// Placeholder for block types not yet implemented (AnimationBlock, RevealBlock).
// These do not gate progress.
function Placeholder({ label }: { label: string }) {
  return (
    <div className="mx-auto max-w-2xl rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
      {label} — coming in a later session.
    </div>
  )
}

export function LessonPlayer({ lesson, onComplete, onExit }: LessonPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [solvedIds, setSolvedIds] = useState<ReadonlySet<string>>(new Set())

  const blocks = lesson.blocks
  const block = blocks[currentIndex]
  const isLast = currentIndex === blocks.length - 1

  const canAdvance = useMemo(
    () => !isGated(block) || solvedIds.has(block.id),
    [block, solvedIds],
  )

  function markSolved(id: string) {
    setSolvedIds((prev) => {
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }

  function handleContinue() {
    if (isLast) {
      onComplete?.()
      return
    }
    setCurrentIndex((i) => Math.min(i + 1, blocks.length - 1))
  }

  function renderBlock() {
    switch (block.type) {
      case 'text':
        return <TextBlock block={block} />
      case 'calculator':
        return <CalculatorBlock block={block} />
      case 'interaction':
        return (
          <InteractionBlock block={block} onCorrect={() => markSolved(block.id)} />
        )
      case 'animation':
        return <AnimationBlock block={block} />
      case 'binary-octet':
        return <BinaryOctetBlock block={block} />
      case 'bit-boundary':
        return <BitBoundaryBlock block={block} />
      case 'reveal':
        return <Placeholder label={block.title ?? 'Reveal'} />
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <div className="flex w-full gap-1 p-1">
        {blocks.map((b, i) => (
          <div
            key={b.id}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              i <= currentIndex ? 'bg-sky-600' : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-12">
        <div className="mb-8 flex items-center gap-3 text-sm font-medium uppercase tracking-wide text-slate-400">
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="rounded text-slate-500 transition hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              ← Modules
            </button>
          )}
          <span>
            {lesson.title} · {currentIndex + 1} / {blocks.length}
          </span>
        </div>

        <div className="flex-1">{renderBlock()}</div>

        <div className="mt-12 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleContinue}
            disabled={!canAdvance}
            className="rounded-lg bg-sky-600 px-6 py-2.5 font-medium text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isLast ? 'Finish' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  )
}
