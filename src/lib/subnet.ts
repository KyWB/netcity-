// Subnet math utilities — pure functions shared by the lesson calculator, the
// lab validators, and (later) the sim engine. No React, no side effects.

export interface SubnetInfo {
  valid: boolean
  networkAddress: string
  broadcastAddress: string
  firstHost: string | null
  lastHost: string | null
  usableHosts: number
  totalAddresses: number
}

export function isValidIp(ip: string): boolean {
  return !Number.isNaN(ipToInt(ip))
}

export function ipToInt(ip: string): number {
  const octets = ip.trim().split('.')
  if (octets.length !== 4) return NaN
  let value = 0
  for (const octet of octets) {
    // Reject empty strings, signs, and non-digits that Number() would coerce.
    if (!/^\d{1,3}$/.test(octet)) return NaN
    const n = Number(octet)
    if (n < 0 || n > 255) return NaN
    value = value * 256 + n
  }
  return value >>> 0
}

export function intToIp(value: number): string {
  return [
    (value >>> 24) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 8) & 0xff,
    value & 0xff,
  ].join('.')
}

// Parse a mask string — CIDR ("/26" or "26") or dotted ("255.255.255.192") —
// into a prefix length, or null if it cannot be parsed.
export function parsePrefix(mask: string | undefined): number | null {
  if (!mask) return null
  const trimmed = mask.trim()
  const cidrMatch = /^\/?(\d{1,2})$/.exec(trimmed)
  if (cidrMatch) {
    const prefix = Number(cidrMatch[1])
    return prefix >= 0 && prefix <= 32 ? prefix : null
  }
  const maskInt = ipToInt(trimmed)
  if (Number.isNaN(maskInt)) return null
  // A valid mask is a run of 1s followed by 0s. Count leading 1s, then confirm
  // the remainder is all zeros.
  let prefix = 0
  let seenZero = false
  for (let bit = 31; bit >= 0; bit--) {
    const isSet = (maskInt & (1 << bit)) !== 0
    if (isSet) {
      if (seenZero) return null
      prefix++
    } else {
      seenZero = true
    }
  }
  return prefix
}

export function networkAddress(ipInt: number, prefix: number): number {
  if (prefix <= 0) return 0
  const mask = (0xffffffff << (32 - prefix)) >>> 0
  return (ipInt & mask) >>> 0
}

export function broadcastAddress(ipInt: number, prefix: number): number {
  const hostBits = 32 - prefix
  const network = networkAddress(ipInt, prefix)
  return (network + (2 ** hostBits - 1)) >>> 0
}

// Full breakdown for a given IP + prefix. Returns valid: false for malformed
// input so callers can render a hint instead of throwing.
export function subnetInfo(ip: string, prefix: number): SubnetInfo {
  const ipInt = ipToInt(ip)
  const invalid: SubnetInfo = {
    valid: false,
    networkAddress: '—',
    broadcastAddress: '—',
    firstHost: null,
    lastHost: null,
    usableHosts: 0,
    totalAddresses: 0,
  }
  if (Number.isNaN(ipInt) || prefix < 0 || prefix > 32) return invalid

  const hostBits = 32 - prefix
  const totalAddresses = 2 ** hostBits
  const network = networkAddress(ipInt, prefix)
  const broadcast = broadcastAddress(ipInt, prefix)
  // /31 and /32 have no conventional usable host range.
  const usableHosts = hostBits >= 2 ? totalAddresses - 2 : 0

  return {
    valid: true,
    networkAddress: intToIp(network),
    broadcastAddress: intToIp(broadcast),
    firstHost: usableHosts > 0 ? intToIp((network + 1) >>> 0) : null,
    lastHost: usableHosts > 0 ? intToIp((broadcast - 1) >>> 0) : null,
    usableHosts,
    totalAddresses,
  }
}
