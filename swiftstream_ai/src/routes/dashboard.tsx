import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useStadium } from '../lib/context'
import { getStatusColor, getStatusLabel, getPrediction, type Gate } from '../lib/simulation'

export const Route = createFileRoute('/dashboard')({
  component: Dashboard,
})

function BackArrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
}

function TrendArrow({ trend }: { trend: Gate['trend'] }) {
  if (trend === 'up') return <span style={{ color: '#ef4444', fontSize: 12 }}>▲</span>
  if (trend === 'down') return <span style={{ color: '#22c55e', fontSize: 12 }}>▼</span>
  return <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>▬</span>
}

function RefreshIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"
      style={{ animation: spinning ? 'spin 0.8s linear infinite' : 'none' }}
    >
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-4.5" />
    </svg>
  )
}

export default function Dashboard() {
  const { gates, sections, isRefreshing, refresh, lastRefresh } = useStadium()
  const [selectedGate, setSelectedGate] = useState<Gate | null>(null)

  const avgDensity = Math.round(gates.reduce((s, g) => s + g.density, 0) / gates.length)
  const criticalGates = gates.filter(g => g.status === 'critical')
  const highGates = gates.filter(g => g.status === 'high')
  const clearGates = gates.filter(g => g.status === 'low')

  // Crowd trend data for the chart (simulate historical)
  const trendLabels = ['-30m', '-25m', '-20m', '-15m', '-10m', '-5m', 'Now']
  const trendValues = trendLabels.map((_, i) => {
    const base = avgDensity
    const offset = (trendLabels.length - 1 - i) * 3
    return Math.min(99, Math.max(5, base - offset + (Math.random() - 0.5) * 8))
  })

  return (
    <div
      className="page-enter min-h-screen"
      style={{ background: 'linear-gradient(160deg, #0d1a30 0%, #0f172a 60%)' }}
    >
      {/* Header */}
      <div className="px-5 pt-12 pb-5 flex items-center gap-3">
        <Link to="/" className="tap-effect" style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center' }}>
          <BackArrow />
        </Link>
        <div className="flex-1">
          <h1 style={{ fontSize: 20, fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>
            Live Crowd Dashboard
          </h1>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '2px 0 0', fontWeight: 500 }}>
            Real-time gate & section monitoring
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={isRefreshing}
          className="tap-effect flex items-center gap-1.5"
          style={{
            padding: '6px 12px',
            borderRadius: 999,
            background: 'rgba(34,197,94,0.12)',
            border: '1px solid rgba(34,197,94,0.25)',
            color: '#22c55e',
            fontSize: 12,
            fontWeight: 700,
            cursor: isRefreshing ? 'not-allowed' : 'pointer',
            opacity: isRefreshing ? 0.6 : 1,
          }}
        >
          <RefreshIcon spinning={isRefreshing} />
          {isRefreshing ? '…' : 'Refresh'}
        </button>
      </div>

      {/* Summary Pills */}
      <div className="px-5 flex gap-2 mb-5 overflow-x-auto pb-1">
        {[
          { label: 'Avg Density', value: `${avgDensity}%`, color: getStatusColor(avgDensity < 30 ? 'low' : avgDensity < 60 ? 'medium' : avgDensity < 80 ? 'high' : 'critical') },
          { label: 'Critical', value: criticalGates.length, color: '#ef4444' },
          { label: 'High', value: highGates.length, color: '#f97316' },
          { label: 'Clear', value: clearGates.length, color: '#22c55e' },
        ].map(p => (
          <div
            key={p.label}
            className="glass-card rounded-xl px-4 py-2.5 flex-shrink-0"
            style={{ borderColor: `${p.color}25` }}
          >
            <div style={{ fontSize: 18, fontWeight: 900, color: p.color }}>{p.value}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: 700, letterSpacing: '0.06em' }}>{p.label}</div>
          </div>
        ))}
      </div>

      {/* Gate Cards */}
      <div className="px-5 mb-5">
        <h2 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
          Gate Monitoring
        </h2>
        <div className="flex flex-col gap-3">
          {gates.map((gate, i) => {
            const color = getStatusColor(gate.status)
            const isSelected = selectedGate?.id === gate.id
            return (
              <div key={gate.id} className={`anim-fade-in-up delay-${i * 50}`}>
                <button
                  onClick={() => setSelectedGate(isSelected ? null : gate)}
                  className="w-full glass-card rounded-2xl p-4 tap-effect text-left"
                  style={{ cursor: 'pointer', borderColor: isSelected ? `${color}40` : 'rgba(255,255,255,0.08)', transition: 'all 0.2s' }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="rounded-xl flex items-center justify-center"
                        style={{ width: 40, height: 40, background: `${color}18`, border: `1px solid ${color}30` }}
                      >
                        <span style={{ fontSize: 14, fontWeight: 900, color }}>{gate.name.split(' ')[1]}</span>
                      </div>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 800 }}>{gate.name}</div>
                        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 1 }}>{gate.location}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 justify-end">
                        <TrendArrow trend={gate.trend} />
                        <span style={{ fontSize: 22, fontWeight: 900, color, lineHeight: 1 }}>{gate.density}%</span>
                      </div>
                      <div
                        className="inline-block px-2 py-0.5 rounded-full mt-1"
                        style={{ background: `${color}18`, border: `1px solid ${color}30`, color, fontSize: 10, fontWeight: 700 }}
                      >
                        {getStatusLabel(gate.status)}
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="rounded-full overflow-hidden" style={{ height: 6, background: 'rgba(255,255,255,0.07)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${gate.density}%`,
                        background: `linear-gradient(90deg, ${color}aa, ${color})`,
                        transition: 'width 0.8s ease',
                        boxShadow: `0 0 8px ${color}60`,
                      }}
                    />
                  </div>

                  {/* Expanded Detail */}
                  {isSelected && (
                    <div
                      className="mt-4 pt-4 anim-fade-in"
                      style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}
                    >
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Prediction', value: getPrediction(gate) },
                          { label: 'Trend', value: gate.trend === 'up' ? 'Increasing' : gate.trend === 'down' ? 'Decreasing' : 'Stable' },
                          { label: 'Location', value: gate.location },
                          { label: 'Status', value: getStatusLabel(gate.status) },
                        ].map(d => (
                          <div key={d.label}>
                            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{d.label}</div>
                            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{d.value}</div>
                          </div>
                        ))}
                      </div>
                      <Link
                        to="/routes"
                        className="tap-effect mt-3 flex items-center justify-center gap-2 rounded-xl"
                        style={{
                          padding: '10px',
                          background: `${color}15`,
                          border: `1px solid ${color}30`,
                          color,
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        Route via {gate.name} →
                      </Link>
                    </div>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Section Overview */}
      <div className="px-5 mb-5">
        <h2 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
          Stadium Sections
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {sections.map((sec, i) => {
            const color = getStatusColor(sec.status)
            const occupiedCount = Math.round((sec.density / 100) * sec.capacity)
            return (
              <div
                key={sec.id}
                className={`glass-card rounded-2xl p-4 anim-fade-in-up delay-${i * 50}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{sec.name}</div>
                  <span style={{ fontSize: 16, fontWeight: 900, color }}>{sec.density}%</span>
                </div>
                <div className="rounded-full overflow-hidden mb-2" style={{ height: 5, background: 'rgba(255,255,255,0.07)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${sec.density}%`, background: color, transition: 'width 0.8s ease' }}
                  />
                </div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
                  {occupiedCount.toLocaleString()} / {sec.capacity.toLocaleString()} seats
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Crowd Trend Chart */}
      <div className="px-5 mb-6">
        <h2 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
          Crowd Trend — Last 30min
        </h2>
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-end gap-1.5" style={{ height: 80 }}>
            {trendValues.map((v, i) => {
              const pct = v / 100
              const barColor = v < 30 ? '#22c55e' : v < 60 ? '#eab308' : v < 80 ? '#f97316' : '#ef4444'
              const isLast = i === trendValues.length - 1
              return (
                <div key={i} className="flex flex-col items-center gap-1 flex-1">
                  <div className="flex-1 flex items-end w-full rounded-t-sm overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 4 }}>
                    <div
                      className="w-full rounded-t-sm bar-animated"
                      style={{
                        height: `${pct * 100}%`,
                        background: isLast ? `linear-gradient(0deg, ${barColor}80, ${barColor})` : `${barColor}60`,
                        boxShadow: isLast ? `0 0 8px ${barColor}60` : 'none',
                        transition: 'height 0.8s ease',
                        animationDelay: `${i * 0.07}s`,
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.3)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {trendLabels[i]}
                  </div>
                </div>
              )
            })}
          </div>
          <div
            className="flex items-center justify-between mt-3 pt-3"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>
              Updated {lastRefresh.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <div className="flex items-center gap-3">
              {[
                { color: '#22c55e', label: 'Low' },
                { color: '#eab308', label: 'Med' },
                { color: '#ef4444', label: 'High' },
              ].map(l => (
                <div key={l.label} className="flex items-center gap-1">
                  <span className="rounded-full" style={{ width: 6, height: 6, background: l.color, display: 'inline-block' }} />
                  <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
