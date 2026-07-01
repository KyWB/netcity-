import { useMemo, useState } from 'react'
import { Background, ReactFlow } from '@xyflow/react'
import type { Edge } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { AnimationBlock as AnimationBlockContent } from '../../../types/lesson'
import type { Topology } from '../../../types/topology'
import { TopologyNode } from '../../topology/TopologyNode'
import type { TopologyFlowNode } from '../../topology/TopologyNode'

interface AnimationBlockProps {
  block: AnimationBlockContent
}

const nodeTypes = { topology: TopologyNode }

function toFlowNodes(topology: Topology): TopologyFlowNode[] {
  return topology.nodes.map((node) => ({
    id: node.id,
    type: 'topology',
    position: node.position,
    data: { kind: node.type, label: node.label },
    draggable: false,
    selectable: false,
    connectable: false,
  }))
}

function toFlowEdges(topology: Topology): Edge[] {
  return topology.links.map((link) => ({
    id: link.id,
    source: link.from.nodeId,
    target: link.to.nodeId,
  }))
}

export function AnimationBlock({ block }: AnimationBlockProps) {
  const [step, setStep] = useState(0)
  const total = block.steps.length
  const current = block.steps[step]

  const nodes = useMemo(() => toFlowNodes(current.topology), [current])
  const edges = useMemo(() => toFlowEdges(current.topology), [current])

  const isFirst = step === 0
  const isLast = step === total - 1

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-4 text-2xl font-semibold tracking-tight text-slate-900">
        {block.title}
      </h2>

      <div className="h-[380px] w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
        <ReactFlow
          key={`step-${step}`}
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.25 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag={false}
          panOnScroll={false}
          zoomOnScroll={false}
          zoomOnPinch={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
        >
          <Background />
        </ReactFlow>
      </div>

      <p className="mt-5 text-lg leading-relaxed text-slate-700">{current.caption}</p>

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={isFirst}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <span className="text-sm font-medium text-slate-500">
          Step {step + 1} of {total}
        </span>

        <button
          type="button"
          onClick={() => setStep((s) => Math.min(total - 1, s + 1))}
          disabled={isLast}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  )
}
