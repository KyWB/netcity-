// Subnetting lecture content — authored as typed data, rendered block-by-block
// by the lesson components. No JSX and no topologies live here as markup; the
// animation steps reference Topology objects defined inline as data.

import type { Lesson, AnimationStep } from '../../types/lesson'
import type { Topology } from '../../types/topology'

// --- Animation topologies -------------------------------------------------
// The block-2 animation shows a single /24 network splitting into two /25s.
// Each step is a caption plus a Topology snapshot. Networks are drawn as
// `cloud` nodes; the label carries the CIDR so the split reads visually.

const step0Topology: Topology = {
  id: 'anim-24-whole',
  label: 'One /24 network',
  nodes: [
    {
      id: 'net-24',
      type: 'cloud',
      label: '192.168.1.0/24\n256 addresses · 254 usable',
      position: { x: 250, y: 120 },
      interfaces: [],
    },
  ],
  links: [],
}

const step1Topology: Topology = {
  id: 'anim-24-halved',
  label: 'Borrowing one host bit',
  nodes: [
    {
      id: 'net-24',
      type: 'cloud',
      label: '192.168.1.0/24\nborrow 1 bit → /25',
      position: { x: 250, y: 120 },
      interfaces: [],
    },
  ],
  links: [],
}

const step2Topology: Topology = {
  id: 'anim-two-25s',
  label: 'Two /25 subnets',
  nodes: [
    {
      id: 'net-25-lower',
      type: 'cloud',
      label: '192.168.1.0/25\n.1–.126 usable',
      position: { x: 120, y: 120 },
      interfaces: [],
    },
    {
      id: 'net-25-upper',
      type: 'cloud',
      label: '192.168.1.128/25\n.129–.254 usable',
      position: { x: 400, y: 120 },
      interfaces: [],
    },
  ],
  links: [],
}

const splitAnimation: AnimationStep[] = [
  {
    caption:
      'Now the same idea at the address-range level. Start with a single /24: 192.168.1.0 — 256 total addresses, 254 usable for hosts.',
    topology: step0Topology,
  },
  {
    caption:
      'To split it in two, we borrow one bit from the host portion. The prefix grows from /24 to /25.',
    topology: step1Topology,
  },
  {
    caption:
      'The borrowed bit gives two subnets of 128 addresses each: 192.168.1.0/25 and 192.168.1.128/25. Each keeps a network and broadcast address, leaving 126 usable hosts.',
    topology: step2Topology,
  },
]

// --- Lesson ----------------------------------------------------------------

export const subnettingLesson: Lesson = {
  id: 'subnetting-lesson',
  title: 'Subnetting',
  blocks: [
    {
      id: 'intro-text',
      type: 'text',
      heading: 'What is a subnet?',
      body:
        'A subnet is a slice of a larger network carved out by extending the prefix length. ' +
        'Splitting one big network into smaller ones keeps broadcast traffic contained, lets ' +
        'you apply different security rules per segment, and hands each group of devices its own ' +
        'address range. Subnetting is simply deciding where to draw those boundaries.',
    },
    {
      id: 'binary-foundation',
      type: 'text',
      heading: 'An IP address is 32 bits',
      body:
        'Under the hood, every IPv4 address is a 32-bit number — four 8-bit octets, shown ' +
        'in decimal only for our convenience. 192.168.1.0 is really ' +
        '11000000.10101000.00000001.00000000. Subnetting is all about where you split those ' +
        '32 bits into a network part and a host part, so it helps to see the bits.',
    },
    {
      id: 'binary-octet',
      type: 'binary-octet',
      prompt:
        'Each octet is 8 bits, and each bit is worth double the one to its right. Tap the ' +
        'bits to see how they add up to a value from 0 to 255.',
      initialValue: 192,
      challenge: { target: 200, hint: 'Flip bits until the octet equals 200.' },
    },
    {
      id: 'bit-boundary',
      type: 'bit-boundary',
      heading: 'Borrowing bits',
      prompt:
        'The prefix length is just where the network/host boundary sits. Drag it right to ' +
        'borrow host bits — every bit you borrow doubles the number of subnets and halves ' +
        'the hosts in each.',
      ip: '192.168.1.0',
      basePrefix: 24,
      initialPrefix: 24,
      challenge: {
        targetSubnets: 4,
        hint: 'Borrow bits until the /24 is split into 4 equal subnets.',
      },
    },
    {
      id: 'split-animation',
      type: 'animation',
      title: 'The same split, as address ranges',
      steps: splitAnimation,
    },
    {
      id: 'subnet-calculator',
      type: 'calculator',
      calculator: 'subnet',
      prompt:
        'Try it yourself. Change the prefix length and watch the network address, broadcast ' +
        'address, host range, and host count update live.',
      initialIp: '192.168.1.0',
      initialPrefix: 24,
    },
    {
      id: 'usable-hosts-check',
      type: 'interaction',
      interaction: {
        kind: 'multiple-choice',
        prompt: 'This network is 10.0.0.0/26 — how many usable hosts does it have?',
        options: [
          {
            id: 'a',
            label: '64',
            correct: false,
            explanation:
              '64 is the total number of addresses in a /26, but two are reserved: the network ' +
              'address and the broadcast address.',
          },
          {
            id: 'b',
            label: '62',
            correct: true,
            explanation:
              'Correct. A /26 has 2^(32−26) = 64 addresses. Subtract the network and broadcast ' +
              'addresses and 62 remain usable for hosts.',
          },
          {
            id: 'c',
            label: '60',
            correct: false,
            explanation:
              'Only two addresses are reserved per subnet — the network and broadcast — not four. ' +
              'A /26 leaves 62 usable.',
          },
          {
            id: 'd',
            label: '32',
            correct: false,
            explanation:
              'That would be the usable count for a /27 (32 addresses, 30 usable). A /26 is twice ' +
              'as large: 62 usable.',
          },
        ],
      },
    },
    {
      id: 'bridge-to-lab',
      type: 'text',
      heading: 'Your turn',
      body:
        'You have seen how a prefix boundary carves a network into equal pieces and how to count ' +
        'the hosts in each. In the lab you will take a real /24, split it into four equal subnets, ' +
        'and configure a router so every subnet has a working gateway.',
    },
  ],
}
