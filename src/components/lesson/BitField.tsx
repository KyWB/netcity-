import { ipToInt } from '../../lib/subnet'

interface BitFieldProps {
  ip: string
  prefix: number
  // When set, bits in [basePrefix, prefix) render as "borrowed" (amber) rather
  // than plain network. Omit for a simple network/host split.
  basePrefix?: number
  showDecimals?: boolean
}

// Colour a single bit by its role and draw the prefix boundary as a left border.
function cellClass(global: number, prefix: number, basePrefix?: number): string {
  const networkEnd = basePrefix ?? prefix
  const role =
    global < networkEnd
      ? 'bg-sky-100 text-sky-700'
      : basePrefix !== undefined && global < prefix
        ? 'bg-amber-100 text-amber-700'
        : 'bg-slate-100 text-slate-400'
  const boundary = global === prefix ? ' border-l-2 border-slate-900' : ''
  return `flex h-6 w-5 items-center justify-center font-mono text-xs ${role}${boundary}`
}

// The 32 bits of an IPv4 address, grouped into four octets, with the
// network/host boundary marked. Shared by the calculator and the bit-boundary
// lesson block so both speak the same visual language.
export function BitField({ ip, prefix, basePrefix, showDecimals = true }: BitFieldProps) {
  const ipInt = ipToInt(ip)
  return (
    <div
      className="overflow-x-auto pb-1"
      role="img"
      aria-label={`${ip} with a ${prefix}-bit network prefix and ${32 - prefix} host bits`}
    >
      <div className="flex min-w-max justify-center gap-3">
        {[0, 1, 2, 3].map((k) => {
          const decimal = (ipInt >>> (24 - 8 * k)) & 0xff
          return (
            <div key={k} className="flex flex-col items-center gap-1">
              <div className="flex overflow-hidden rounded-md">
                {Array.from({ length: 8 }, (_, i) => {
                  const global = k * 8 + i
                  const bit = (ipInt >>> (31 - global)) & 1
                  return (
                    <span key={i} className={cellClass(global, prefix, basePrefix)}>
                      {bit}
                    </span>
                  )
                })}
              </div>
              {showDecimals && (
                <span className="font-mono text-xs text-slate-500">{decimal}</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
