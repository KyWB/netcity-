import { useState } from 'react'
import type { BitBoundaryBlock as BitBoundaryBlockContent } from '../../../types/lesson'
import { BitField } from '../BitField'
import { ChallengeStatus } from '../ChallengeStatus'

interface BitBoundaryBlockProps {
  block: BitBoundaryBlockContent
}

export function BitBoundaryBlock({ block }: BitBoundaryBlockProps) {
  const { ip, basePrefix } = block
  const [prefix, setPrefix] = useState(block.initialPrefix)

  const borrowed = Math.max(0, prefix - basePrefix)
  const subnets = 2 ** borrowed
  const hostBits = 32 - prefix
  const hosts = hostBits >= 2 ? 2 ** hostBits - 2 : 0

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
        <BitField ip={ip} prefix={prefix} basePrefix={basePrefix} />

        <div className="mt-6">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Prefix /{prefix} — drag to borrow host bits
            </span>
            <input
              type="range"
              min={basePrefix}
              max={32}
              value={prefix}
              onChange={(e) => setPrefix(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
          </label>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <Stat label="Bits borrowed" value={String(borrowed)} />
          <Stat label="Subnets (2^borrowed)" value={subnets.toLocaleString()} />
          <Stat label="Hosts each" value={hosts.toLocaleString()} />
        </div>

        <div className="mt-5 flex justify-center gap-4 text-xs text-slate-500">
          <Legend className="bg-sky-100" label="network" />
          <Legend className="bg-amber-100" label="borrowed" />
          <Legend className="bg-slate-100" label="host" />
        </div>

        {block.challenge && (
          <ChallengeStatus
            hint={block.challenge.hint}
            solved={subnets === block.challenge.targetSubnets}
          />
        )}
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 px-2 py-3">
      <div className="font-mono text-xl font-bold text-slate-900">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{label}</div>
    </div>
  )
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-sm ${className}`} />
      {label}
    </span>
  )
}
