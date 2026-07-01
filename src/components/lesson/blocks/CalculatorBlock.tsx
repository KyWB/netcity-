import { useState } from 'react'
import type { CalculatorBlock as CalculatorBlockContent } from '../../../types/lesson'
import { subnetInfo } from '../../../lib/subnet'
import { BitField } from '../BitField'

interface CalculatorBlockProps {
  block: CalculatorBlockContent
}

interface OutputRowProps {
  label: string
  value: string
}

function OutputRow({ label, value }: OutputRowProps) {
  return (
    <div className="flex items-baseline justify-between border-b border-slate-100 py-2 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="font-mono text-sm font-medium text-slate-900">{value}</span>
    </div>
  )
}

// Live subnet calculator. IP and prefix are editable; every output recomputes
// on each keystroke / slider move.
export function CalculatorBlock({ block }: CalculatorBlockProps) {
  const [ip, setIp] = useState(block.initialIp)
  const [prefix, setPrefix] = useState(block.initialPrefix)
  const info = subnetInfo(ip, prefix)

  return (
    <div className="mx-auto max-w-2xl">
      {block.prompt && (
        <p className="mb-6 text-lg leading-relaxed text-slate-700">{block.prompt}</p>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              IP address
            </span>
            <input
              type="text"
              value={ip}
              onChange={(e) => setIp(e.target.value)}
              spellCheck={false}
              className={`w-full rounded-lg border px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-sky-500 ${
                info.valid ? 'border-slate-300' : 'border-rose-400 bg-rose-50'
              }`}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Prefix length /{prefix}
            </span>
            <input
              type="range"
              min={0}
              max={32}
              value={prefix}
              onChange={(e) => setPrefix(Number(e.target.value))}
              className="mt-3 w-full accent-sky-600"
            />
          </label>
        </div>

        {info.valid ? (
          <>
            <div className="mt-6 rounded-lg bg-slate-50 px-4 py-2">
              <OutputRow label="Network address" value={info.networkAddress} />
              <OutputRow label="Broadcast address" value={info.broadcastAddress} />
              <OutputRow
                label="Host range"
                value={
                  info.firstHost && info.lastHost
                    ? `${info.firstHost} – ${info.lastHost}`
                    : 'none'
                }
              />
              <OutputRow
                label="Usable hosts"
                value={info.usableHosts.toLocaleString()}
              />
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Binary</span>
                <span className="flex gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-sm bg-sky-100" />
                    network
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-sm bg-slate-100" />
                    host
                  </span>
                </span>
              </div>
              <BitField ip={ip} prefix={prefix} />
            </div>
          </>
        ) : (
          <div className="mt-6 rounded-lg bg-slate-50 px-4 py-2">
            <p className="py-2 text-sm text-rose-600">
              Enter a valid IPv4 address (e.g. 192.168.1.0).
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
