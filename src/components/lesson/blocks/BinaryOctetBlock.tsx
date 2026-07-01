import { useState } from 'react'
import type { BinaryOctetBlock as BinaryOctetBlockContent } from '../../../types/lesson'
import { ChallengeStatus } from '../ChallengeStatus'

interface BinaryOctetBlockProps {
  block: BinaryOctetBlockContent
}

// Place values of the eight bits in an octet, most-significant first.
const PLACES = [128, 64, 32, 16, 8, 4, 2, 1]

function clampOctet(n: number): number {
  if (Number.isNaN(n)) return 0
  return Math.min(255, Math.max(0, Math.trunc(n)))
}

// Interactive octet: tap bits to flip them and watch the decimal value update.
export function BinaryOctetBlock({ block }: BinaryOctetBlockProps) {
  const [value, setValue] = useState(() => clampOctet(block.initialValue))
  const binary = PLACES.map((p) => ((value & p) !== 0 ? '1' : '0')).join('')

  return (
    <div className="mx-auto max-w-2xl">
      {block.heading && (
        <h2 className="mb-4 text-2xl font-semibold tracking-tight text-slate-900">
          {block.heading}
        </h2>
      )}
      {block.prompt && (
        <p className="mb-6 text-lg leading-relaxed text-slate-700">{block.prompt}</p>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex justify-center gap-1.5 sm:gap-2">
          {PLACES.map((place) => {
            const on = (value & place) !== 0
            return (
              <button
                key={place}
                type="button"
                onClick={() => setValue((v) => v ^ place)}
                aria-pressed={on}
                aria-label={`Bit worth ${place}, currently ${on ? 'on' : 'off'}`}
                className="flex flex-col items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <span
                  className={`flex h-11 w-9 items-center justify-center rounded-md font-mono text-lg font-semibold transition ${
                    on
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {on ? '1' : '0'}
                </span>
                <span className="font-mono text-xs text-slate-400">{place}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-6 text-center text-lg">
          <span className="font-mono text-slate-500">{binary}</span>
          <span className="mx-2 text-slate-400">=</span>
          <span className="font-mono text-2xl font-bold text-slate-900">{value}</span>
        </div>

        {block.challenge && (
          <ChallengeStatus
            hint={block.challenge.hint}
            solved={value === block.challenge.target}
          />
        )}
      </div>
    </div>
  )
}
