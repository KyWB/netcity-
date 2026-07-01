import { describe, it, expect } from 'vitest'
import {
  ipToInt,
  intToIp,
  isValidIp,
  parsePrefix,
  networkAddress,
  broadcastAddress,
  subnetInfo,
} from './subnet'

describe('ipToInt / intToIp', () => {
  it('round-trips valid addresses', () => {
    expect(intToIp(ipToInt('192.168.1.1'))).toBe('192.168.1.1')
    expect(ipToInt('0.0.0.0')).toBe(0)
    expect(ipToInt('255.255.255.255')).toBe(0xffffffff >>> 0)
  })

  it('rejects malformed addresses', () => {
    expect(Number.isNaN(ipToInt('999.1.1.1'))).toBe(true)
    expect(Number.isNaN(ipToInt('1.2.3'))).toBe(true)
    expect(Number.isNaN(ipToInt('a.b.c.d'))).toBe(true)
    expect(isValidIp('192.168.1.0')).toBe(true)
    expect(isValidIp('256.0.0.1')).toBe(false)
  })
})

describe('parsePrefix', () => {
  it('parses CIDR forms', () => {
    expect(parsePrefix('/26')).toBe(26)
    expect(parsePrefix('26')).toBe(26)
  })

  it('parses dotted masks', () => {
    expect(parsePrefix('255.255.255.192')).toBe(26)
    expect(parsePrefix('255.255.255.0')).toBe(24)
    expect(parsePrefix('0.0.0.0')).toBe(0)
    expect(parsePrefix('255.255.255.255')).toBe(32)
  })

  it('rejects invalid / non-contiguous masks', () => {
    expect(parsePrefix('255.0.255.0')).toBeNull()
    expect(parsePrefix('/33')).toBeNull()
    expect(parsePrefix(undefined)).toBeNull()
    expect(parsePrefix('nonsense')).toBeNull()
  })
})

describe('networkAddress / broadcastAddress', () => {
  it('computes the /26 block containing an address', () => {
    expect(intToIp(networkAddress(ipToInt('192.168.10.70'), 26))).toBe('192.168.10.64')
    expect(intToIp(broadcastAddress(ipToInt('192.168.10.70'), 26))).toBe('192.168.10.127')
  })
})

describe('subnetInfo', () => {
  it('/24', () => {
    const s = subnetInfo('192.168.1.10', 24)
    expect(s.valid).toBe(true)
    expect(s.networkAddress).toBe('192.168.1.0')
    expect(s.broadcastAddress).toBe('192.168.1.255')
    expect(s.firstHost).toBe('192.168.1.1')
    expect(s.lastHost).toBe('192.168.1.254')
    expect(s.usableHosts).toBe(254)
  })

  it('/26', () => {
    const s = subnetInfo('10.0.0.0', 26)
    expect(s.usableHosts).toBe(62)
    expect(s.broadcastAddress).toBe('10.0.0.63')
  })

  it('/31 and /32 have no usable host range', () => {
    expect(subnetInfo('10.0.0.0', 31).usableHosts).toBe(0)
    expect(subnetInfo('10.0.0.0', 31).firstHost).toBeNull()
    expect(subnetInfo('10.0.0.0', 32).usableHosts).toBe(0)
  })

  it('flags invalid input', () => {
    expect(subnetInfo('999.0.0.0', 24).valid).toBe(false)
  })
})
