import { describe, it, expect } from 'vitest'
import { runValidation } from './validation'
import { subnettingLab } from '../modules/subnetting/lab'
import type { Topology } from '../types/topology'

// Clone the lab's starting topology and configure the router's interfaces.
function configureRouter(ips: (string | undefined)[], mask = '/26'): Topology {
  const t = structuredClone(subnettingLab.topology)
  const router = t.nodes.find((n) => n.id === 'r1')
  if (!router) throw new Error('router r1 missing from lab topology')
  router.interfaces.forEach((iface, i) => {
    if (ips[i]) {
      iface.ip = ips[i]
      iface.mask = mask
    }
  })
  return t
}

const CORRECT = ['192.168.10.1', '192.168.10.65', '192.168.10.129', '192.168.10.193']

describe('subnetting lab validation', () => {
  it('passes every objective for a correct four-/26 split', () => {
    const results = runValidation(subnettingLab.objectives, configureRouter(CORRECT))
    expect(results.every((r) => r.passed)).toBe(true)
  })

  it('fails the interface-count objective when fewer than four are configured', () => {
    const results = runValidation(subnettingLab.objectives, configureRouter(['192.168.10.1']))
    expect(results[0].passed).toBe(false)
  })

  it('fails first-usable when an IP is not network + 1', () => {
    const results = runValidation(
      subnettingLab.objectives,
      configureRouter(['192.168.10.2', '192.168.10.65', '192.168.10.129', '192.168.10.193']),
    )
    expect(results[1].passed).toBe(false)
  })

  it('fails the prefix objective when the mask is wrong', () => {
    const results = runValidation(subnettingLab.objectives, configureRouter(CORRECT, '/25'))
    expect(results[2].passed).toBe(false)
  })

  it('fails the overlap objective when two interfaces share a subnet', () => {
    const results = runValidation(
      subnettingLab.objectives,
      configureRouter(['192.168.10.1', '192.168.10.1', '192.168.10.129', '192.168.10.193']),
    )
    expect(results[3].passed).toBe(false)
  })
})
