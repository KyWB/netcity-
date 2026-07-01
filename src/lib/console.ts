// Console simulation — interprets learner commands (ping, show ip route,
// show arp) against the live topology. Pure: no React, no store, no I/O.

import type { Topology } from '../types/topology'
import { intToIp, ipToInt, isValidIp, networkAddress, parsePrefix } from './subnet'

interface ActiveInterface {
  nodeLabel: string
  name: string
  ip: string
  ipInt: number
  prefix: number
  mac: string
}

// Deterministic, obviously-fake MAC derived from a seed (node id + interface
// id). Uses the locally-administered 02: prefix.
function fakeMac(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  const bytes = [
    0x02,
    (hash >>> 24) & 0xff,
    (hash >>> 16) & 0xff,
    (hash >>> 8) & 0xff,
    hash & 0xff,
    seed.length & 0xff,
  ]
  return bytes.map((b) => b.toString(16).padStart(2, '0')).join(':')
}

// Every interface with a valid IP + mask, across all devices.
function activeInterfaces(topology: Topology): ActiveInterface[] {
  const result: ActiveInterface[] = []
  for (const node of topology.nodes) {
    for (const iface of node.interfaces) {
      if (!iface.ip) continue
      const ipInt = ipToInt(iface.ip)
      if (Number.isNaN(ipInt)) continue
      const prefix = parsePrefix(iface.mask)
      if (prefix === null) continue
      result.push({
        nodeLabel: node.label,
        name: iface.name,
        ip: iface.ip,
        ipInt,
        prefix,
        mac: fakeMac(`${node.id}:${iface.id}`),
      })
    }
  }
  return result
}

// Interpret one command line against the live topology. Returns output lines.
export function runCommand(input: string, topology: Topology): string[] {
  const parts = input.trim().split(/\s+/)
  const cmd = parts[0].toLowerCase()
  const ifaces = activeInterfaces(topology)

  if (cmd === 'ping') {
    const target = parts[1]
    if (!target || !isValidIp(target)) {
      return ['Usage: ping <ip>  (e.g. ping 192.168.10.1)']
    }
    const targetInt = ipToInt(target)
    const reachable = ifaces.some(
      (i) =>
        networkAddress(i.ipInt, i.prefix) === networkAddress(targetInt, i.prefix),
    )
    return reachable
      ? [`PING ${target}`, `Reply from ${target}: Success`]
      : [`PING ${target}`, 'Request timed out.']
  }

  const line = parts.join(' ').toLowerCase()
  if (line === 'show ip route') {
    if (ifaces.length === 0) return ['No connected routes.']
    return [
      'Codes: C - connected',
      '',
      ...ifaces.map(
        (i) =>
          `C   ${intToIp(networkAddress(i.ipInt, i.prefix))}/${i.prefix} is directly connected, ${i.name}`,
      ),
    ]
  }

  if (line === 'show arp') {
    if (ifaces.length === 0) return ['ARP table is empty.']
    return [
      `${'Address'.padEnd(17)}${'MAC'.padEnd(20)}Interface`,
      ...ifaces.map(
        (i) => `${i.ip.padEnd(17)}${i.mac.padEnd(20)}${i.name} (${i.nodeLabel})`,
      ),
    ]
  }

  return [`Unknown command: ${input}`, 'Try: ping <ip>, show ip route, show arp']
}
