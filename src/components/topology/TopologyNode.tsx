import { Handle, Position } from '@xyflow/react'
import type { Node, NodeProps } from '@xyflow/react'
import type { NodeType } from '../../types/topology'

// Data carried on every React Flow node in NetLearn. `kind` drives the icon and
// accent color; `label` may contain newlines (rendered line-by-line).
export interface TopologyNodeData extends Record<string, unknown> {
  kind: NodeType
  label: string
}

export type TopologyFlowNode = Node<TopologyNodeData, 'topology'>

// Subtle per-type accent so a router doesn't look like a PC looks like a
// network. Border + icon color only; body stays white for contrast.
const ACCENT: Record<NodeType, string> = {
  router: 'border-sky-400 text-sky-600',
  switch: 'border-amber-400 text-amber-600',
  pc: 'border-slate-300 text-slate-500',
  server: 'border-violet-400 text-violet-600',
  cloud: 'border-teal-400 text-teal-600',
}

function Icon({ kind }: { kind: NodeType }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  switch (kind) {
    case 'router':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="2" y="14" width="20" height="7" rx="1.5" />
          <path d="M7 10l3-3M7 7h3v3M17 10l-3-3M17 7h-3v3" />
        </svg>
      )
    case 'switch':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="2" y="8" width="20" height="8" rx="1.5" />
          <path d="M6 16v3M10 16v3M14 16v3M18 16v3" />
        </svg>
      )
    case 'server':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="4" y="3" width="16" height="8" rx="1.5" />
          <rect x="4" y="13" width="16" height="8" rx="1.5" />
          <path d="M8 7h.01M8 17h.01" />
        </svg>
      )
    case 'cloud':
      return (
        <svg {...common} aria-hidden="true">
          <path d="M7 18a4 4 0 010-8 5 5 0 019.6-1.5A3.5 3.5 0 0117 18H7z" />
        </svg>
      )
    case 'pc':
    default:
      return (
        <svg {...common} aria-hidden="true">
          <rect x="3" y="4" width="18" height="12" rx="1.5" />
          <path d="M9 20h6M12 16v4" />
        </svg>
      )
  }
}

export function TopologyNode({ data }: NodeProps<TopologyFlowNode>) {
  const lines = data.label.split('\n')
  return (
    <div
      className={`flex min-w-[9rem] max-w-[13rem] items-center gap-2.5 rounded-lg border-2 bg-white px-3 py-2 shadow-sm ${ACCENT[data.kind]}`}
    >
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <span className="shrink-0">
        <Icon kind={data.kind} />
      </span>
      <div className="min-w-0 leading-tight">
        {lines.map((line, i) => (
          <div
            key={i}
            className={
              i === 0
                ? 'truncate text-sm font-semibold text-slate-800'
                : 'text-xs text-slate-500'
            }
          >
            {line}
          </div>
        ))}
      </div>
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </div>
  )
}
