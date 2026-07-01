// Topology schema — the single source of truth for every network diagram in
// NetLearn, used by both lecture animations and the lab canvas.
// Topologies are always defined as data; never hardcode them in JSX.

export type NodeType = 'router' | 'switch' | 'pc' | 'server' | 'cloud'

export type LinkState = 'up' | 'down'

export interface Topology {
  id: string
  label: string
  nodes: NetworkNode[]
  links: Link[]
}

export interface NetworkNode {
  id: string
  type: NodeType
  label: string
  position: { x: number; y: number }
  interfaces: NetworkInterface[]
}

export interface NetworkInterface {
  id: string
  name: string // e.g. "Gi0/0", "eth0", "Fa0/1"
  ip?: string // e.g. "192.168.1.1"
  mask?: string // e.g. "255.255.255.0" or "/24"
  state: LinkState
  connectedTo?: { nodeId: string; interfaceId: string }
}

export interface Link {
  id: string
  from: { nodeId: string; interfaceId: string }
  to: { nodeId: string; interfaceId: string }
  state: LinkState
}
