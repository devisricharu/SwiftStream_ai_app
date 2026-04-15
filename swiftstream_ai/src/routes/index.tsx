import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useStadium } from '../lib/context'
import { getStatusColor, getStatusLabel } from '../lib/simulation'

export const Route = createFileRoute('/')({
  component: Home,
})

function RefreshIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      className="w-4 h-4"
      style={{ animation: spinning ? 'spin 0.8s linear infinite' : 'none' }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-4.5" />
    </svg>
  )
}

const PHASE_LABELS: Record<string, string> = {
  'pre-match': 'Pre-Match',
  'first-half': '1st Half',
  'halftime': 'Half Time',
  'second-half': '2nd Half',
  'post-match': 'Full Time',
}

const PHASE_COLORS: Record<string, string> = {
  'pre-match': '#38bdf8',
  'first-half': '#22c55e',
  'halftime': '#eab308',
  'second-half': '#22c55e',
  'post-match': '#a78bfa',
}

export default function Home() {
  const { gates, foodStalls, alerts, totalAttendance, phase, isRefreshing, refresh, lastRefresh } =
    useStadium()
  const [tick, setTick] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setTick(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const avgDensity = Math.round(gates.reduce((s, g) => s + g.density, 0) / gates.length)
  const criticalAlerts = alerts.filter(a => a.type === 'critical').length
  const bestStall = foodStalls.find(s => s.isRecommended)
  const clearGates = gates.filter(g => g.status === 'low')
  const phaseColor = PHASE_COLORS[phase] || '#22c55e'

  const aiSuggestions = [
    bestStall
      ? `Best food now: ${bestStall.name} (${bestStall.waitTime}m wait)`
      : 'Checking food stall availability…',
    clearGates.length > 0
      ? `${clearGates[0].name} is clear — fastest exit right now`
      : 'All exits moderately busy — plan ahead',
    avgDensity < 60
      ? `Comfortable conditions — stadium ${avgDensity}% occupied`
      : `Stadium ${avgDensity}% full — allow extra travel time`,
  ]

  return (
    <div
      className="page-enter min-h-screen"
      style={{ background: 'linear-gradient(160deg, #0f1b38 0%, #0f172a 50%)' }}
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="px-5 pt-12 pb-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className="w-2 h-2 rounded-full pulse-green"
                style={{ background: '#22c55e', display: 'inline-block' }}
              />
              <span style={{ color: '#22c55e', fontSize: 10, fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                Live
              </span>
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1, margin: 0 }}>
              SwiftStream<span style={{ color: '#22c55e' }}> AI</span>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.38)', fontSize: 12, marginTop: 4, fontWeight: 500 }}>
              Smart Stadium Experience
            </p>
          </div>
          <div className="text-right">
            <div style={{ fontSize: 22, fontWeight: 900, fontFamily: 'monospace', letterSpacing: '-0.02em' }}>
              {tick.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, marginTop: 1 }}>
              {tick.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
            <div
              className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full"
              style={{
                background: `${phaseColor}18`,
                border: `1px solid ${phaseColor}40`,
                color: phaseColor,
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              {PHASE_LABELS[phase]}
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats Row ──────────────────────────────────────────────────────── */}
      <div className="px-5 grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Attendance', value: totalAttendance.toLocaleString(), sub: 'in stadium', color: '#22c55e' },
          { label: 'Avg Density', value: `${avgDensity}%`, sub: 'crowd level', color: getStatusColor(avgDensity < 30 ? 'low' : avgDensity < 60 ? 'medium' : avgDensity < 80 ? 'high' : 'critical') },
          { label: 'Alerts', value: String(criticalAlerts), sub: criticalAlerts > 0 ? 'active' : 'all clear', color: criticalAlerts > 0 ? '#ef4444' : '#22c55e' },
        ].map((s, i) => (
          <div
            key={s.label}
            className={`glass-card rounded-2xl p-3 text-center anim-fade-in-up delay-${(i + 1) * 50}`}
          >
            <div style={{ fontSize: 22, fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 9, color: '#22c55e', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 3 }}>{s.label}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 1 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Gate Overview ──────────────────────────────────────────────────── */}
      <div className="px-5 mb-5">
        <div className="flex justify-between items-center mb-3">
          <h2 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', margin: 0 }}>
            Gate Status
          </h2>
          <Link
            to="/dashboard"
            style={{ color: '#22c55e', fontSize: 12, fontWeight: 700 }}
          >
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {gates.map((gate, i) => {
            const color = getStatusColor(gate.status)
            return (
              <Link to="/dashboard" key={gate.id}>
                <div
                  className={`glass-card rounded-xl p-3 tap-effect anim-fade-in-up delay-${(i + 1) * 50}`}
                  style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.85)' }}>
                      {gate.name}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: color, display: 'inline-block', boxShadow: `0 0 6px ${color}` }}
                    />
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 900, color, lineHeight: 1 }}>
                    {gate.density}%
                  </div>
                  <div
                    className="mt-1.5 rounded-full overflow-hidden"
                    style={{ height: 3, background: 'rgba(255,255,255,0.08)' }}
                  >
                    <div
                      className="h-full rounded-full bar-animated"
                      style={{ width: `${gate.density}%`, background: color, transition: 'width 0.8s ease' }}
                    />
                  </div>
                  <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', marginTop: 3, fontWeight: 600, letterSpacing: '0.06em' }}>
                    {gate.location}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* ── Quick Actions ──────────────────────────────────────────────────── */}
      <div className="px-5 mb-5">
        <h2 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
          Quick Actions
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { to: '/routes', label: 'Find Best Route', color: '#22c55e', icon: <RouteIcon color="#22c55e" /> },
            { to: '/concessions', label: 'Check Queue', color: '#eab308', icon: <QueueIcon color="#eab308" /> },
            { to: '/alerts', label: 'Live Alerts', color: '#ef4444', icon: <BellIcon color="#ef4444" /> },
          ].map(({ to, label, color, icon }) => (
            <Link to={to} key={to}>
              <div
                className="glass-card rounded-xl p-4 flex flex-col items-center gap-2 tap-effect"
                style={{ cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center' }}
              >
                <div
                  className="rounded-full flex items-center justify-center"
                  style={{ width: 42, height: 42, background: `${color}18` }}
                >
                  {icon}
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.85)', lineHeight: 1.3 }}>
                  {label}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Emergency & Info ───────────────────────────────────────────────── */}
      <div className="px-5 mb-5">
        <h2 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
          Emergency & Info
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'First Aid', color: '#ef4444', bg: 'rgba(239,68,68,0.12)', symbol: '+', loc: 'Sections A, C, F' },
            { label: 'Restrooms', color: '#38bdf8', bg: 'rgba(56,189,248,0.12)', symbol: '◉', loc: 'Every section' },
            { label: 'Exits', color: '#22c55e', bg: 'rgba(34,197,94,0.12)', symbol: '→', loc: 'All 6 gates' },
          ].map(item => (
            <button
              key={item.label}
              className="tap-effect rounded-xl p-3.5 text-center"
              style={{ background: item.bg, border: `1px solid ${item.color}20`, cursor: 'pointer', width: '100%' }}
            >
              <div style={{ fontSize: 24, fontWeight: 900, color: item.color, lineHeight: 1, marginBottom: 4 }}>
                {item.symbol}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.75)' }}>{item.label}</div>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', marginTop: 2 }}>{item.loc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* ── AI Suggestion Panel ────────────────────────────────────────────── */}
      <div className="px-5 mb-5">
        <div
          className="glass-card-green rounded-2xl p-4 anim-fade-in-up delay-300"
          style={{ position: 'relative', overflow: 'hidden' }}
        >
          <div
            style={{
              position: 'absolute',
              top: -20,
              right: -20,
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: 'rgba(34,197,94,0.07)',
              pointerEvents: 'none',
            }}
          />
          <div className="flex items-center gap-2 mb-3">
            <div
              className="rounded-full flex items-center justify-center"
              style={{ width: 26, height: 26, background: 'rgba(34,197,94,0.2)' }}
            >
              <AIIcon />
            </div>
            <span style={{ fontSize: 10, fontWeight: 800, color: '#22c55e', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              AI Suggestions
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {aiSuggestions.map((s, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <span
                  className="rounded-full mt-1.5 flex-shrink-0"
                  style={{ width: 5, height: 5, background: '#22c55e', display: 'inline-block' }}
                />
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', margin: 0, lineHeight: 1.5, fontWeight: 500 }}>
                  {s}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Refresh ────────────────────────────────────────────────────────── */}
      <div className="px-5 mb-6 flex items-center justify-between">
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', fontWeight: 500 }}>
          Updated {lastRefresh.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>
        <button
          onClick={refresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 tap-effect"
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            background: 'rgba(34,197,94,0.15)',
            border: '1px solid rgba(34,197,94,0.3)',
            color: '#22c55e',
            fontSize: 13,
            fontWeight: 800,
            cursor: isRefreshing ? 'not-allowed' : 'pointer',
            opacity: isRefreshing ? 0.6 : 1,
            letterSpacing: '0.04em',
          }}
        >
          <RefreshIcon spinning={isRefreshing} />
          {isRefreshing ? 'Updating…' : 'Refresh'}
        </button>
      </div>
    </div>
  )
}

// ── Small icon components ──────────────────────────────────────────────────────
function RouteIcon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" className="w-5 h-5">
      <circle cx="5" cy="6" r="3" /><circle cx="19" cy="18" r="3" />
      <path d="M5 9v4a7 7 0 0 0 7 7h1M14 6h1a7 7 0 0 1 7 7v1" />
    </svg>
  )
}

function QueueIcon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" className="w-5 h-5">
      <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  )
}

function BellIcon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" className="w-5 h-5">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  )
}

function AIIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" className="w-3.5 h-3.5">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" />
    </svg>
  )
}
