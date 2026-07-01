import { describe, it, expect } from 'vitest'
import { runCommand } from './console'
import type { Topology } from '../types/topology'

const topo: Topology = {
  id: 't',
  label: 't',
  nodes: [
    {
      id: 'r1',
      type: 'router',
      label: 'R1',
      position: { x: 0, y: 0 },
      interfaces: [{ id: 'g0', name: 'Gi0/0', ip: '192.168.10.1', mask: '/26', state: 'up' }],
    },
    {
      id: 'pc1',
      type: 'pc',
      label: 'PC-1',
      position: { x: 0, y: 0 },
      interfaces: [{ id: 'e0', name: 'eth0', state: 'down' }], // unconfigured → ignored
    },
  ],
  links: [],
}

const empty: Topology = { id: 'e', label: 'e', nodes: [], links: [] }

describe('runCommand: ping', () => {
  it('reaches an address in a configured subnet', () => {
    expect(runCommand('ping 192.168.10.9', topo).join('\n')).toContain('Success')
  })
  it('times out for an unreachable address', () => {
    expect(runCommand('ping 10.0.0.1', topo).join('\n')).toContain('Request timed out')
  })
  it('shows usage for a bad argument', () => {
    expect(runCommand('ping notanip', topo)[0]).toContain('Usage')
  })
})

describe('runCommand: show ip route', () => {
  it('lists the connected network', () => {
    const out = runCommand('show ip route', topo).join('\n')
    expect(out).toContain('192.168.10.0/26')
    expect(out).toContain('Gi0/0')
  })
  it('reports nothing when unconfigured', () => {
    expect(runCommand('show ip route', empty).join('\n')).toContain('No connected routes')
  })
})

describe('runCommand: show arp', () => {
  it('lists configured interfaces with a deterministic MAC', () => {
    const out = runCommand('show arp', topo).join('\n')
    expect(out).toContain('192.168.10.1')
    expect(out).toMatch(/02:[0-9a-f]{2}:[0-9a-f]{2}:[0-9a-f]{2}:[0-9a-f]{2}:[0-9a-f]{2}/)
  })
  it('is deterministic across calls', () => {
    expect(runCommand('show arp', topo)).toEqual(runCommand('show arp', topo))
  })
})

describe('runCommand: unknown', () => {
  it('reports unknown commands', () => {
    expect(runCommand('teleport', topo).join('\n')).toContain('Unknown command')
  })
})
