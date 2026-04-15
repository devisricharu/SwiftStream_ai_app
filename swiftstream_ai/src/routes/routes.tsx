import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useStadium } from '../lib/context'
import { dijkstra, stadiumNodes, getStatusColor, getCrowdStatus } from '../lib/simulation'

export const Route = createFileRoute('/routes')({
  component: RouteFinder,
})

function BackArrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
}

const DESTINATIONS = [
  { id: 'main_exit', label: 'Main Exit' },
  { id: 'gate_a', label: 'Gate A' },
  { id: 'gate_b', label: 'Gate B' },
  { id: 'gate_c', label: 'Gate C' },
  { id: 'gate_d', label: 'Gate D' },
  { id: 'gate_e', label: 'Gate E' },
  { id: 'gate_f', label: 'Gate F' },
  { id: 'food_1', label: 'Food Court A' },
  { id: 'food_2', label: 'Food Court B' },
]

const NODE_ICONS: Record<string, string> = {
  seat: '◎',
  gate: '⬡',
  section: '▦',
  food: '◈',
  exit: '⬥',
}

export default function RouteFinder() {
  const { gates } = useStadium()
  const [destination, setDestination] = useState('main_exit')
  const [result, setResult] = useState<ReturnType<typeof dijkstra> | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [calculated, setCalculated] = useState(false)

  function handleFindRoute() {
    setIsCalculating(true)
    setTimeout(() => {
      const r = dijkstra('seat', destination, gates)
      setResult(r)
      setIsCalculating(false)
      setCalculated(true)
    }, 600)
  }

  const crowdDensities: Record<string, number> = {}
  gates.forEach(g => { crowdDensities[g.id] = g.density })

  return (
    <div
      className="page-enter min-h-screen"
      style={{ background: 'linear-gradient(160deg, #0d1730 0%, #0f172a 60%)' }}
    >
      {/* Header */}
      <div className="px-5 pt-12 pb-5 flex items-center gap-3">
        <Link to="/" className="tap-effect" style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center' }}>
          <BackArrow />
        </Link>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>
            Route Optimizer
          </h1>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '2px 0 0', fontWeight: 500 }}>
            Dijkstra-powered smart routing
          </p>
        </div>
      </div>

      {/* Algorithm Badge */}
      <div className="px-5 mb-5">
        <div
          className="glass-card rounded-xl p-3 flex items-center gap-3"
          style={{ borderColor: 'rgba(34,197,94,0.2)' }}
        >
          <div
            className="rounded-lg flex items-center justify-center"
            style={{ width: 36, height: 36, background: 'rgba(34,197,94,0.12)', flexShrink: 0 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" className="w-4.5 h-4.5">
              <circle cx="5" cy="6" r="3" /><circle cx="19" cy="6" r="3" /><circle cx="12" cy="18" r="3" />
              <path d="M8 6h8M7 9l5 6M17 9l-5 6" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#22c55e' }}>Dijkstra Algorithm Active</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 1, fontWeight: 500 }}>
              Weights adjusted by real-time crowd density
            </div>
          </div>
        </div>
      </div>

      {/* Route Selector */}
      <div className="px-5 mb-5">
        <h2 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
          Plan Your Route
        </h2>
        <div className="glass-card rounded-2xl p-4">
          {/* From */}
          <div className="flex items-center gap-3 mb-4">
            <div
              className="rounded-full flex items-center justify-center flex-shrink-0"
              style={{ width: 36, height: 36, background: 'rgba(34,197,94,0.15)', border: '2px solid rgba(34,197,94,0.4)' }}
            >
              <span style={{ fontSize: 16 }}>◎</span>
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>From</div>
              <div style={{ fontSize: 14, fontWeight: 800, marginTop: 1 }}>Your Seat</div>
            </div>
          </div>

          {/* Connector */}
          <div className="flex items-center gap-3 mb-4">
            <div style={{ width: 36, display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: 2, height: 24, background: 'rgba(255,255,255,0.1)', borderRadius: 1 }} />
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', fontWeight: 500 }}>optimal path via least congested zones</div>
          </div>

          {/* To */}
          <div className="flex items-center gap-3">
            <div
              className="rounded-full flex items-center justify-center flex-shrink-0"
              style={{ width: 36, height: 36, background: 'rgba(56,189,248,0.15)', border: '2px solid rgba(56,189,248,0.4)' }}
            >
              <span style={{ fontSize: 16 }}>⬥</span>
            </div>
            <div className="flex-1">
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>To</div>
              <select
                value={destination}
                onChange={e => { setDestination(e.target.value); setCalculated(false); setResult(null) }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'white',
                  fontSize: 14,
                  fontWeight: 800,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  outline: 'none',
                  marginTop: 1,
                  width: '100%',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                }}
              >
                {DESTINATIONS.map(d => (
                  <option key={d.id} value={d.id} style={{ background: '#1e293b', color: 'white' }}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <button
          onClick={handleFindRoute}
          disabled={isCalculating}
          className="w-full mt-3 tap-effect flex items-center justify-center gap-2"
          style={{
            padding: '14px',
            borderRadius: 16,
            background: isCalculating ? 'rgba(34,197,94,0.3)' : 'linear-gradient(135deg, #22c55e, #16a34a)',
            color: '#0f172a',
            fontSize: 15,
            fontWeight: 900,
            cursor: isCalculating ? 'not-allowed' : 'pointer',
            letterSpacing: '0.03em',
            boxShadow: isCalculating ? 'none' : '0 4px 24px rgba(34,197,94,0.3)',
            transition: 'all 0.2s',
          }}
        >
          {isCalculating ? (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4" style={{ animation: 'spin 0.8s linear infinite' }}>
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              Calculating optimal route…
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <circle cx="5" cy="6" r="3" /><circle cx="19" cy="18" r="3" />
                <path d="M5 9v4a7 7 0 0 0 7 7h1M14 6h1a7 7 0 0 1 7 7v1" />
              </svg>
              Find Best Route
            </>
          )}
        </button>
      </div>

      {/* Result */}
      {result && calculated && (
        <div className="px-5 mb-5 anim-fade-in-up">
          {/* Recommendation Banner */}
          <div
            className="rounded-2xl p-4 mb-4"
            style={{
              background: result.avoided.length > 0
                ? 'linear-gradient(135deg, rgba(234,179,8,0.12) 0%, rgba(234,179,8,0.04) 100%)'
                : 'linear-gradient(135deg, rgba(34,197,94,0.12) 0%, rgba(34,197,94,0.04) 100%)',
              border: `1px solid ${result.avoided.length > 0 ? 'rgba(234,179,8,0.25)' : 'rgba(34,197,94,0.25)'}`,
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <svg viewBox="0 0 24 24" fill="none" stroke={result.avoided.length > 0 ? '#eab308' : '#22c55e'} strokeWidth="2" className="w-4 h-4">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span style={{ fontSize: 11, fontWeight: 800, color: result.avoided.length > 0 ? '#eab308' : '#22c55e', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                AI Route Recommendation
              </span>
            </div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', margin: 0, lineHeight: 1.5, fontWeight: 500 }}>
              {result.recommendation}
            </p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { label: 'Est. Time', value: `${result.estimatedTime}m`, color: '#22c55e' },
              { label: 'Waypoints', value: String(result.path.length), color: '#38bdf8' },
              { label: 'Gates Avoided', value: String(result.avoided.length), color: result.avoided.length > 0 ? '#eab308' : '#22c55e' },
            ].map(s => (
              <div key={s.label} className="glass-card rounded-xl p-3 text-center">
                <div style={{ fontSize: 20, fontWeight: 900, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Path Visualization */}
          <div className="glass-card rounded-2xl p-4">
            <h3 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16, marginTop: 0 }}>
              Route Path
            </h3>
            <div className="flex flex-col gap-0">
              {result.pathLabels.map((label, i) => {
                const nodeId = result.path[i]
                const nodeType = stadiumNodes[nodeId]?.type || 'section'
                const isGate = nodeType === 'gate'
                const gateData = isGate ? gates.find(g => g.id === nodeId) : null
                const density = gateData?.density ?? (crowdDensities[nodeId] || 0)
                const color = gateData ? getStatusColor(gateData.status) : isGate ? '#22c55e' : 'rgba(255,255,255,0.6)'
                const isFirst = i === 0
                const isLast = i === result.pathLabels.length - 1
                const icon = NODE_ICONS[nodeType] || '•'

                return (
                  <div key={i} className="flex items-stretch gap-3">
                    {/* Timeline */}
                    <div className="flex flex-col items-center" style={{ width: 32, flexShrink: 0 }}>
                      <div
                        className="rounded-full flex items-center justify-center"
                        style={{
                          width: 28,
                          height: 28,
                          background: isFirst || isLast ? `${isFirst ? '#22c55e' : '#38bdf8'}20` : `${color}15`,
                          border: `2px solid ${isFirst ? '#22c55e' : isLast ? '#38bdf8' : color}50`,
                          fontSize: 12,
                          flexShrink: 0,
                          zIndex: 1,
                        }}
                      >
                        {icon}
                      </div>
                      {!isLast && (
                        <div style={{ width: 2, flex: 1, background: 'rgba(255,255,255,0.08)', minHeight: 16 }} />
                      )}
                    </div>
                    {/* Content */}
                    <div
                      style={{
                        paddingBottom: isLast ? 0 : 16,
                        paddingTop: 2,
                        flex: 1,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: isFirst ? '#22c55e' : isLast ? '#38bdf8' : 'white' }}>
                            {label}
                          </div>
                          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 1, fontWeight: 600, textTransform: 'capitalize' }}>
                            {nodeType}
                          </div>
                        </div>
                        {isGate && gateData && (
                          <div
                            className="px-2 py-0.5 rounded-full"
                            style={{
                              background: `${color}18`,
                              border: `1px solid ${color}30`,
                              color,
                              fontSize: 11,
                              fontWeight: 700,
                            }}
                          >
                            {gateData.density}%
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Avoided Gates */}
          {result.avoided.length > 0 && (
            <div
              className="mt-4 rounded-2xl p-3 flex items-start gap-3"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" className="w-4 h-4 mt-0.5 flex-shrink-0">
                <circle cx="12" cy="12" r="10" />
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              </svg>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#ef4444' }}>High-Traffic Areas Avoided</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2, fontWeight: 500 }}>
                  {result.avoided.join(' · ')}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Current Gate Status (for context) */}
      <div className="px-5 mb-6">
        <h2 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
          Current Gate Status
        </h2>
        <div className="flex flex-col gap-2">
          {gates.map(gate => {
            const color = getStatusColor(gate.status)
            return (
              <div key={gate.id} className="glass-card rounded-xl px-4 py-3 flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: color, boxShadow: `0 0 6px ${color}` }}
                />
                <div className="flex-1">
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{gate.name}</span>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginLeft: 6, fontWeight: 500 }}>{gate.location}</span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 800, color }}>{gate.density}%</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
