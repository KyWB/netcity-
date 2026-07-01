// Subnetting lab — a Build lab. The learner is handed an unconfigured router
// and four PCs and must split 192.168.10.0/24 into four /26 subnets, wiring and
// configuring the router so each subnet has a gateway.
//
// Each objective carries both a `validate` function (the authoritative check,
// run against the learner's live topology) and an optional declarative `check`
// descriptor for tooling/display.

import type {
  Lab,
  Objective,
  ObjectiveResult,
} from '../../types/lesson'
import type { NetworkNode, NetworkInterface, Topology } from '../../types/topology'

// The router the learner configures. Objectives target this node.
const ROUTER_ID = 'r1'
// The network being subnetted, as a 32-bit integer, and the required prefix.
const BASE_NETWORK = ipToInt('192.168.10.0')
const BASE_PREFIX = 24
const REQUIRED_PREFIX = 26
const REQUIRED_SUBNETS = 4

// --- IP helpers ------------------------------------------------------------

function ipToInt(ip: string): number {
  const octets = ip.trim().split('.')
  if (octets.length !== 4) return NaN
  let value = 0
  for (const octet of octets) {
    const n = Number(octet)
    if (!Number.isInteger(n) || n < 0 || n > 255) return NaN
    value = value * 256 + n
  }
  // Force unsigned 32-bit.
  return value >>> 0
}

function intToIp(value: number): string {
  return [
    (value >>> 24) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 8) & 0xff,
    value & 0xff,
  ].join('.')
}

// Accepts either CIDR ("/26" or "26") or a dotted mask ("255.255.255.192").
// Returns the prefix length, or null if it cannot be parsed.
function parsePrefix(mask: string | undefined): number | null {
  if (!mask) return null
  const trimmed = mask.trim()
  const cidrMatch = /^\/?(\d{1,2})$/.exec(trimmed)
  if (cidrMatch) {
    const prefix = Number(cidrMatch[1])
    return prefix >= 0 && prefix <= 32 ? prefix : null
  }
  const maskInt = ipToInt(trimmed)
  if (Number.isNaN(maskInt)) return null
  // A valid mask is a run of 1s followed by 0s. Count the leading 1s and
  // confirm the remainder is all zeros.
  let prefix = 0
  let seenZero = false
  for (let bit = 31; bit >= 0; bit--) {
    const isSet = (maskInt & (1 << bit)) !== 0
    if (isSet) {
      if (seenZero) return null // 1 after a 0 → not a contiguous mask
      prefix++
    } else {
      seenZero = true
    }
  }
  return prefix
}

function networkAddress(ipInt: number, prefix: number): number {
  if (prefix === 0) return 0
  const mask = (0xffffffff << (32 - prefix)) >>> 0
  return (ipInt & mask) >>> 0
}

function broadcastAddress(ipInt: number, prefix: number): number {
  const hostBits = 32 - prefix
  const network = networkAddress(ipInt, prefix)
  return (network + (2 ** hostBits - 1)) >>> 0
}

// --- Configured-interface extraction ---------------------------------------

interface ConfiguredInterface {
  name: string
  ipInt: number
  prefix: number
}

function getRouter(topology: Topology): NetworkNode | undefined {
  return topology.nodes.find((node) => node.id === ROUTER_ID)
}

// An interface counts as "configured" once it has both a parseable IP and a
// parseable mask.
function toConfigured(iface: NetworkInterface): ConfiguredInterface | null {
  if (!iface.ip) return null
  const ipInt = ipToInt(iface.ip)
  if (Number.isNaN(ipInt)) return null
  const prefix = parsePrefix(iface.mask)
  if (prefix === null) return null
  return { name: iface.name, ipInt, prefix }
}

function getConfiguredInterfaces(topology: Topology): ConfiguredInterface[] {
  const router = getRouter(topology)
  if (!router) return []
  return router.interfaces
    .map(toConfigured)
    .filter((iface): iface is ConfiguredInterface => iface !== null)
}

// --- Objective validators ---------------------------------------------------

// 1. The router has four configured interfaces, one per subnet.
function validateInterfaceCount(topology: Topology): ObjectiveResult {
  const router = getRouter(topology)
  if (!router) {
    return { passed: false, feedback: 'No router found in the topology.' }
  }
  const configured = getConfiguredInterfaces(topology)
  if (configured.length === REQUIRED_SUBNETS) {
    return {
      passed: true,
      feedback: 'The router has four configured interfaces, one per subnet.',
    }
  }
  return {
    passed: false,
    feedback: `Expected ${REQUIRED_SUBNETS} configured interfaces (one per subnet); found ${configured.length}. Give each interface an IP address and mask.`,
  }
}

// 2. Each interface IP is the first usable host in its subnet (network + 1).
function validateFirstUsable(topology: Topology): ObjectiveResult {
  const configured = getConfiguredInterfaces(topology)
  if (configured.length === 0) {
    return { passed: false, feedback: 'No interfaces are configured yet.' }
  }
  for (const iface of configured) {
    const firstUsable = (networkAddress(iface.ipInt, iface.prefix) + 1) >>> 0
    if (iface.ipInt !== firstUsable) {
      return {
        passed: false,
        feedback: `${iface.name} (${intToIp(iface.ipInt)}) is not the first usable host of its subnet. The gateway should be ${intToIp(firstUsable)}.`,
      }
    }
  }
  return {
    passed: true,
    feedback: 'Every interface uses the first usable host of its subnet as the gateway.',
  }
}

// 3. Every configured interface uses the correct prefix length (/26).
function validatePrefixLength(topology: Topology): ObjectiveResult {
  const configured = getConfiguredInterfaces(topology)
  if (configured.length === 0) {
    return { passed: false, feedback: 'No interfaces are configured yet.' }
  }
  const wrong = configured.find((iface) => iface.prefix !== REQUIRED_PREFIX)
  if (wrong) {
    return {
      passed: false,
      feedback: `${wrong.name} uses /${wrong.prefix}. Splitting a /24 into four equal subnets requires /${REQUIRED_PREFIX}.`,
    }
  }
  return {
    passed: true,
    feedback: `All interfaces use /${REQUIRED_PREFIX}.`,
  }
}

// 4. No two interfaces share overlapping address space, and every subnet falls
//    inside the assigned 192.168.10.0/24 block.
function validateNoOverlap(topology: Topology): ObjectiveResult {
  const configured = getConfiguredInterfaces(topology)
  if (configured.length < 2) {
    return {
      passed: false,
      feedback: 'Configure the interfaces before checking for overlap.',
    }
  }
  const baseNet = networkAddress(BASE_NETWORK, BASE_PREFIX)
  const baseBroadcast = broadcastAddress(BASE_NETWORK, BASE_PREFIX)
  const ranges = configured.map((iface) => ({
    name: iface.name,
    start: networkAddress(iface.ipInt, iface.prefix),
    end: broadcastAddress(iface.ipInt, iface.prefix),
  }))

  for (const range of ranges) {
    if (range.start < baseNet || range.end > baseBroadcast) {
      return {
        passed: false,
        feedback: `${range.name}'s subnet falls outside 192.168.10.0/24. Every subnet must be carved from the assigned block.`,
      }
    }
  }

  for (let i = 0; i < ranges.length; i++) {
    for (let j = i + 1; j < ranges.length; j++) {
      const a = ranges[i]
      const b = ranges[j]
      if (a.start <= b.end && b.start <= a.end) {
        return {
          passed: false,
          feedback: `${a.name} and ${b.name} overlap. Each subnet must occupy a distinct /${REQUIRED_PREFIX} block.`,
        }
      }
    }
  }
  return {
    passed: true,
    feedback: 'All four subnets are distinct and fit within 192.168.10.0/24.',
  }
}

const objectives: Objective[] = [
  {
    id: 'four-interfaces',
    description: 'The router has four interfaces configured, one per subnet.',
    validate: validateInterfaceCount,
    check: { kind: 'interface-count', nodeId: ROUTER_ID, count: REQUIRED_SUBNETS },
  },
  {
    id: 'first-usable-host',
    description: "Each interface's IP is the first usable host in its subnet.",
    validate: validateFirstUsable,
    check: { kind: 'interfaces-first-usable', nodeId: ROUTER_ID },
  },
  {
    id: 'correct-prefix',
    description: `Each subnet uses the correct prefix length (/${REQUIRED_PREFIX}).`,
    validate: validatePrefixLength,
    check: { kind: 'prefix-length', nodeId: ROUTER_ID, prefix: REQUIRED_PREFIX },
  },
  {
    id: 'no-overlap',
    description: 'No two interfaces share overlapping address space.',
    validate: validateNoOverlap,
    check: { kind: 'no-overlap', nodeId: ROUTER_ID },
  },
]

// --- Pre-built starting topology --------------------------------------------
// One unconfigured router with four physical interfaces, plus four PCs (one per
// future subnet). No links yet — the learner draws them.

function pcNode(
  index: number,
  position: { x: number; y: number },
): NetworkNode {
  return {
    id: `pc${index}`,
    type: 'pc',
    label: `PC-${index}`,
    position,
    interfaces: [{ id: `pc${index}-eth0`, name: 'eth0', state: 'down' }],
  }
}

const startingTopology: Topology = {
  id: 'subnetting-lab-topology',
  label: 'Split 192.168.10.0/24 into four subnets',
  nodes: [
    {
      id: ROUTER_ID,
      type: 'router',
      label: 'R1',
      position: { x: 300, y: 220 },
      interfaces: [
        { id: 'r1-gi0-0', name: 'Gi0/0', state: 'down' },
        { id: 'r1-gi0-1', name: 'Gi0/1', state: 'down' },
        { id: 'r1-gi0-2', name: 'Gi0/2', state: 'down' },
        { id: 'r1-gi0-3', name: 'Gi0/3', state: 'down' },
      ],
    },
    pcNode(1, { x: 60, y: 60 }),
    pcNode(2, { x: 540, y: 60 }),
    pcNode(3, { x: 60, y: 380 }),
    pcNode(4, { x: 540, y: 380 }),
  ],
  links: [],
}

export const subnettingLab: Lab = {
  id: 'subnetting-lab',
  type: 'build',
  scenario:
    "You've been given 192.168.10.0/24. Split it into four equal subnets and " +
    'configure the router interfaces so each subnet has a gateway.',
  topology: startingTopology,
  objectives,
  hints: [
    { id: 'hint-1', text: 'A /24 split into 4 equal parts becomes four /26s.' },
    { id: 'hint-2', text: 'First usable host = network address + 1.' },
  ],
}
