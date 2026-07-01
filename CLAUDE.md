# NetLearn — Project Context for Claude Code

## What this is
A browser-native, interactive networking education platform. Think Codecademy
for networking, but with real packet simulation. Learners go from complete
beginner to industry ready through guided modules, each combining an interactive
lecture and a hands-on lab.

## Tech stack
- React 18 + TypeScript + Vite
- @xyflow/react (React Flow) — topology diagrams and the lab canvas
- Tailwind CSS (v4, loaded via @tailwindcss/vite plugin)
- Framer Motion — animations within lecture blocks
- Zustand — topology and lab state
- Supabase — auth and database (not yet configured)

## Tailwind note
This project uses Tailwind v4. There is no tailwind.config.js.
src/index.css contains only `@import "tailwindcss"`. Do not create a
config file or use v3 syntax.

## Folder structure
src/
  components/
    ui/          reusable primitives (Button, Card, Badge, etc.)
    topology/    React Flow canvas, custom node types
    lesson/      lecture block components
  modules/
    subnetting/  the first complete end-to-end module
  store/         Zustand stores
  types/         shared TypeScript interfaces
  lib/           utilities, sim engine

## Pedagogical model — this is critical

### Lecture mode (Brilliant-style)
Lessons are NOT prose with a quiz at the end. They are sequences of typed
blocks rendered by a component per type. The interaction IS the explanation.

Block types to support:
- TextBlock       — short prose, 2-4 sentences max
- AnimationBlock  — a step-through diagram the learner advances manually
- InteractionBlock — an embedded challenge (pick the right answer, drag a
                     value, click the correct device) with immediate feedback
- CalculatorBlock — a live tool embedded mid-lesson (e.g. subnet calculator
                    where changing the prefix length updates host count live)
- RevealBlock     — content that progressively appears as the learner
                    advances, preventing information front-loading

### Lab mode (Codecademy/LeetCode-style)
Three-panel layout:
- Left panel: mission statement, objective checklist, collapsible hints
- Center panel: React Flow topology canvas (interactive — click devices to
  configure them)
- Right panel: simulated console (ping, show ip route, show arp output
  driven by the sim engine, not real CLI)

Lab types:
- Build: place/connect/configure devices to reach a defined end state
- Troubleshoot: a broken pre-built network, find and fix the fault
- Analyze: read-only topology, predict what happens

Validation: each objective has a programmatic check. "PC-A can ping PC-B"
runs the routing sim between those nodes. Pass = green checkmark, fail =
specific feedback explaining what's wrong.

## Topology JSON schema
All network topologies — in lectures and labs — are defined as data.
This is the source of truth. Do not hardcode topologies in JSX.

```typescript
// src/types/topology.ts
interface Topology {
  id: string
  label: string
  nodes: NetworkNode[]
  links: Link[]
}

interface NetworkNode {
  id: string
  type: 'router' | 'switch' | 'pc' | 'server' | 'cloud'
  label: string
  position: { x: number; y: number }
  interfaces: NetworkInterface[]
}

interface NetworkInterface {
  id: string
  name: string        // e.g. "Gi0/0", "eth0", "Fa0/1"
  ip?: string         // e.g. "192.168.1.1"
  mask?: string       // e.g. "255.255.255.0" or "/24"
  state: 'up' | 'down'
  connectedTo?: { nodeId: string; interfaceId: string }
}

interface Link {
  id: string
  from: { nodeId: string; interfaceId: string }
  to:   { nodeId: string; interfaceId: string }
  state: 'up' | 'down'
}
```

## First module to build: Subnetting
This is the MVP — one complete end-to-end module that proves the full system.

### Lecture content (5 blocks)
1. TextBlock: what is a subnet and why it exists
2. AnimationBlock: a /24 network splitting into two /25s, step by step
3. CalculatorBlock: live subnet calculator — input IP + prefix, outputs
   network address, broadcast, host range, host count. Updates live.
4. InteractionBlock: "This network is 10.0.0.0/26 — how many usable hosts?"
   with 4 options, immediate feedback, brief explanation on answer
5. TextBlock: bridge to the lab

### Lab spec
Type: Build
Scenario: "You've been given 192.168.10.0/24. Split it into four equal
subnets and configure the router interfaces so each subnet has a gateway."

Objectives (each is a checkable condition):
1. Router has four interfaces configured, one per subnet
2. Each interface IP is the first usable host in its subnet
3. Each subnet uses the correct prefix length (/26)
4. No two interfaces share overlapping address space

Pre-placed: one router (unconfigured), four PCs (one per future subnet)
The learner draws links and configures interfaces by clicking the router.

Hints (collapsible):
- "A /24 split into 4 equal parts becomes four /26s"
- "First usable host = network address + 1"

## Coding conventions
- All components are TypeScript functional components with explicit prop types
- No `any` types
- Tailwind only for styling — no inline style objects, no CSS modules
- Components under 150 lines; extract if longer
- Data (topologies, lesson content) lives in separate .ts files, not in
  component files