import { useEffect, useMemo, useState } from 'react'
import { Background, ReactFlow, useNodesState } from '@xyflow/react'
import type { Edge, NodeMouseHandler } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Lab } from '../../types/lesson'
import type { NetworkInterface, NetworkNode, Topology } from '../../types/topology'
import { useLabStore } from '../../store/labStore'
import { TopologyNode } from '../topology/TopologyNode'
import type { TopologyFlowNode } from '../topology/TopologyNode'

interface TopologyCanvasProps {
  lab: Lab
}

const nodeTypes = { topology: TopologyNode }

function toFlowNodes(topology: Topology): TopologyFlowNode[] {
  return topology.nodes.map((node) => ({
    id: node.id,
    type: 'topology',
    position: node.position,
    data: { kind: node.type, label: node.label },
  }))
}

function toFlowEdges(topology: Topology): Edge[] {
  return topology.links.map((link) => ({
    id: link.id,
    source: link.from.nodeId,
    target: link.to.nodeId,
  }))
}

export function TopologyCanvas({ lab }: TopologyCanvasProps) {
  const initialize = useLabStore((s) => s.initialize)
  const storeTopology = useLabStore((s) => s.topology)
  const updateInterface = useLabStore((s) => s.updateInterface)

  useEffect(() => {
    initialize(lab)
  }, [lab, initialize])

  const [nodes, , onNodesChange] = useNodesState(toFlowNodes(lab.topology))
  const edges = useMemo(() => toFlowEdges(lab.topology), [lab])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // Interface values are read from the store (the live copy), never the Lab data.
  const topology = storeTopology ?? lab.topology
  const selectedNode = topology.nodes.find((n) => n.id === selectedId) ?? null

  const handleNodeClick: NodeMouseHandler = (_, node) => setSelectedId(node.id)

  return (
    <div className="flex h-full flex-col">
      <div className="relative h-[480px] w-full overflow-hidden border-b border-slate-200">
        {!selectedId && (
          <div className="pointer-events-none absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-white">
            Click a device to configure it
          </div>
        )}
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onNodeClick={handleNodeClick}
          onPaneClick={() => setSelectedId(null)}
          nodesConnectable={false}
          fitView
          fitViewOptions={{ padding: 0.2 }}
        >
          <Background />
        </ReactFlow>
      </div>

      {selectedNode && (
        <ConfigPanel
          node={selectedNode}
          onUpdate={(interfaceId, patch) =>
            updateInterface(selectedNode.id, interfaceId, patch)
          }
        />
      )}
    </div>
  )
}

interface ConfigPanelProps {
  node: NetworkNode
  onUpdate: (interfaceId: string, patch: Partial<NetworkInterface>) => void
}

// Inline configuration for the clicked device's interfaces.
function ConfigPanel({ node, onUpdate }: ConfigPanelProps) {
  return (
    <div className="overflow-y-auto p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">
        Configure {node.label}
      </h3>

      {node.interfaces.length === 0 ? (
        <p className="text-sm text-slate-500">This device has no interfaces.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {node.interfaces.map((iface) => (
            <div
              key={iface.id}
              className="grid grid-cols-[80px_1fr_1fr_auto] items-center gap-2 rounded-lg border border-slate-200 p-2"
            >
              <span className="font-mono text-sm text-slate-700">{iface.name}</span>
              <input
                type="text"
                value={iface.ip ?? ''}
                placeholder="IP address"
                spellCheck={false}
                onChange={(e) => onUpdate(iface.id, { ip: e.target.value })}
                className="rounded border border-slate-300 px-2 py-1 font-mono text-sm outline-none focus:ring-2 focus:ring-sky-500"
              />
              <input
                type="text"
                value={iface.mask ?? ''}
                placeholder="Mask or /prefix"
                spellCheck={false}
                onChange={(e) => onUpdate(iface.id, { mask: e.target.value })}
                className="rounded border border-slate-300 px-2 py-1 font-mono text-sm outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdate(iface.id, { state: iface.state === 'up' ? 'down' : 'up' })
                }
                className={`rounded px-2 py-1 text-xs font-semibold ${
                  iface.state === 'up'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {iface.state}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
