import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { runCommand } from '../../lib/console'
import { useLabStore } from '../../store/labStore'

const GREETING = ['NetLearn console', 'Commands: ping <ip>, show ip route, show arp']

// Simulated terminal. Commands are interpreted against the live Zustand
// topology by the pure runCommand engine; this component only handles I/O:
// echoing input, showing output, and up/down command history.
export function ConsolePanel() {
  const topology = useLabStore((s) => s.topology)
  const [lines, setLines] = useState<string[]>([...GREETING])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  function submit() {
    const cmd = input.trim()
    if (!cmd) return
    const output = topology ? runCommand(cmd, topology) : ['No topology loaded.']
    setLines((prev) => [...prev, `> ${cmd}`, ...output])
    setHistory((prev) => [...prev, cmd])
    setHistoryIndex(null)
    setInput('')
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      submit()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (history.length === 0) return
      const next =
        historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(next)
      setInput(history[next])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex === null) return
      const next = historyIndex + 1
      if (next >= history.length) {
        setHistoryIndex(null)
        setInput('')
      } else {
        setHistoryIndex(next)
        setInput(history[next])
      }
    }
  }

  return (
    <div className="flex h-full min-h-[320px] flex-col bg-slate-900 font-mono text-sm text-slate-100">
      <div
        ref={scrollRef}
        className="flex-1 overflow-auto whitespace-pre p-3 leading-relaxed"
      >
        {lines.map((line, i) => (
          <div key={i} className={line.startsWith('>') ? 'text-sky-400' : ''}>
            {line === '' ? ' ' : line}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t border-slate-700 px-3 py-2">
        <span className="text-emerald-400">&gt;</span>
        <input
          type="text"
          value={input}
          spellCheck={false}
          autoComplete="off"
          aria-label="Console command input"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
          placeholder="type a command…"
        />
      </div>
    </div>
  )
}
