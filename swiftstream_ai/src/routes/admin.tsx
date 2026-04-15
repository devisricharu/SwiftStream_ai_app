import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useStadium } from '../lib/context'
import { getStatusColor, getStatusLabel } from '../lib/simulation'

export const Route = createFileRoute('/admin')({
  component: Admin,
})

function BackArrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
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

const PHASE_LABELS: Record<string, string> = {
  'pre-match': 'Pre-Match',
  'first-half': '1st Half',
  'halftime': 'Half Time',
  'second-half': '2nd Half',
  'post-match': 'Full Time',
}

export default function Admin() {
  const { gates, sections, alerts, totalAttendance, phase, isRefreshing, refresh, lastRefresh, sendBroadcast } = useStadium()
  const [broadcastMsg, setBroadcastMsg] = useState('')
  const [broadcastSent, setBroadcastSent] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'gates' | 'alerts'>('overview')

  const avgDensity = Math.round(gates.reduce((s, g) => s + g.density, 0) / gates.length)
  const criticalCount = gates.filter(g => g.status === 'critical').length
  const highCount = gates.filter(g => g.status === 'high').length
  const clearCount = gates.filter(g => g.status === 'low').length
  const criticalAlerts = alerts.filter(a => a.type === 'critical').length
  const capacity = 53000

  function handleBroadcast() {
    if (!broadcastMsg.trim()) return
    sendBroadcast(broadcastMsg.trim())
    setBroadcastMsg('')
    setBroadcastSent(true)
    setTimeout(() => setBroadcastSent(false), 3000)
  }

  // Analytics SVG chart data
  const chartBars = gates.map(g => ({
    label: g.name.replace('Gate ', ''),
    value: g.density,
    color: getStatusColor(g.status),
  }))

  return (
    <div
      className="page-enter min-h-screen"
      style={{ background: 'linear-gradient(160deg, #0d0f1f 0%, #0f172a 60%)' }}
    >
      {/* Header */}
      <div
        className="px-5 pt-12 pb-5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center gap-3 mb-3">
          <Link to="/" className="tap-effect" style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center' }}>
            <BackArrow />
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 style={{ fontSize: 20, fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>
                Admin Command Center
              </h1>
            </div>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '2px 0 0', fontWeight: 500 }}>
              Stadium operations & monitoring
            </p>
          </div>
          <div
            className="px-2.5 py-1 rounded-lg"
            style={{ background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.3)', color: '#a855f7', fontSize: 11, fontWeight: 800 }}
          >
            ADMIN
          </div>
        </div>

        {/* Phase + Status Bar */}
        <div className="flex items-center gap-3">
          <div
            className="px-3 py-1.5 rounded-full"
            style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', color: '#22c55e', fontSize: 12, fontWeight: 800 }}
          >
            {PHASE_LABELS[phase] || phase}
          </div>
          <div
            className="flex items-center gap-1.5"
            style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 500 }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 pulse-green inline-block" />
            Live monitoring active
          </div>
          <button
            onClick={refresh}
            disabled={isRefreshing}
            className="tap-effect ml-auto flex items-center gap-1.5"
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.6)',
              fontSize: 12,
              fontWeight: 700,
              cursor: isRefreshing ? 'not-allowed' : 'pointer',
            }}
          >
            <RefreshIcon spinning={isRefreshing} />
            {isRefreshing ? '…' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="px-5 pt-5 grid grid-cols-2 gap-3 mb-5">
        {[
          { label: 'Total Attendance', value: totalAttendance.toLocaleString(), sub: `${Math.round((totalAttendance / capacity) * 100)}% of capacity`, color: '#22c55e' },
          { label: 'Avg Crowd Density', value: `${avgDensity}%`, sub: getStatusLabel(avgDensity < 30 ? 'low' : avgDensity < 60 ? 'medium' : avgDensity < 80 ? 'high' : 'critical'), color: getStatusColor(avgDensity < 30 ? 'low' : avgDensity < 60 ? 'medium' : avgDensity < 80 ? 'high' : 'critical') },
          { label: 'Critical Gates', value: String(criticalCount), sub: `${highCount} high-traffic`, color: criticalCount > 0 ? '#ef4444' : '#22c55e' },
          { label: 'Active Alerts', value: String(criticalAlerts), sub: `${alerts.length} total alerts`, color: criticalAlerts > 0 ? '#ef4444' : '#22c55e' },
        ].map((k, i) => (
          <div key={k.label} className={`glass-card rounded-2xl p-4 anim-fade-in-up delay-${i * 50}`}>
            <div style={{ fontSize: 26, fontWeight: 900, color: k.color, lineHeight: 1 }}>{k.value}</div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>{k.label}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 2, fontWeight: 500 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Tab Nav */}
      <div className="px-5 mb-4 flex gap-2">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'gates', label: 'Gates' },
          { key: 'alerts', label: `Alerts (${alerts.length})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as typeof activeTab)}
            className="tap-effect"
            style={{
              padding: '7px 16px',
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
              background: activeTab === key ? 'rgba(168,85,247,0.2)' : 'rgba(255,255,255,0.05)',
              color: activeTab === key ? '#a855f7' : 'rgba(255,255,255,0.45)',
              border: activeTab === key ? '1px solid rgba(168,85,247,0.35)' : '1px solid rgba(255,255,255,0.07)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="px-5 anim-fade-in">
          {/* Analytics Chart */}
          <div className="glass-card rounded-2xl p-4 mb-4">
            <h3 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16, marginTop: 0 }}>
              Gate Density Heatmap
            </h3>
            <div className="flex items-end gap-2" style={{ height: 120 }}>
              {chartBars.map((bar) => (
                <div key={bar.label} className="flex flex-col items-center gap-1 flex-1">
                  <div style={{ fontSize: 10, fontWeight: 700, color: bar.color }}>{bar.value}%</div>
                  <div
                    className="w-full rounded-t-lg overflow-hidden"
                    style={{ height: 90, background: 'rgba(255,255,255,0.05)', borderRadius: 8, display: 'flex', alignItems: 'flex-end' }}
                  >
                    <div
                      className="w-full bar-animated"
                      style={{
                        height: `${bar.value}%`,
                        background: `linear-gradient(0deg, ${bar.color}90, ${bar.color})`,
                        boxShadow: `0 0 10px ${bar.color}50`,
                        borderRadius: '8px 8px 0 0',
                        transition: 'height 0.8s ease',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.4)' }}>{bar.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Section Overview */}
          <div className="glass-card rounded-2xl p-4 mb-4">
            <h3 style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12, marginTop: 0 }}>
              Stadium Section Status
            </h3>
            <div className="flex flex-col gap-3">
              {sections.map(sec => {
                const color = getStatusColor(sec.status)
                return (
                  <div key={sec.id} className="flex items-center gap-3">
                    <div style={{ fontSize: 12, fontWeight: 700, minWidth: 88, color: 'rgba(255,255,255,0.8)' }}>{sec.name}</div>
                    <div className="flex-1 rounded-full overflow-hidden" style={{ height: 8, background: 'rgba(255,255,255,0.07)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${sec.density}%`,
                          background: `linear-gradient(90deg, ${color}80, ${color})`,
                          transition: 'width 0.8s ease',
                        }}
                      />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color, minWidth: 36, textAlign: 'right' }}>{sec.density}%</div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Broadcast */}
          <div
            className="rounded-2xl p-4 mb-6"
            style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)' }}
          >
            <div className="flex items-center gap-2 mb-3">
              <svg viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2" className="w-4 h-4">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <h3 style={{ fontSize: 12, fontWeight: 800, color: '#a855f7', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
                Broadcast Message
              </h3>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={broadcastMsg}
                onChange={e => setBroadcastMsg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleBroadcast()}
                placeholder="Enter stadium-wide message…"
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(168,85,247,0.25)',
                  borderRadius: 12,
                  padding: '10px 14px',
                  color: 'white',
                  fontSize: 13,
                  fontFamily: 'inherit',
                  fontWeight: 500,
                  outline: 'none',
                }}
              />
              <button
                onClick={handleBroadcast}
                disabled={!broadcastMsg.trim()}
                className="tap-effect"
                style={{
                  padding: '10px 16px',
                  borderRadius: 12,
                  background: broadcastMsg.trim() ? 'rgba(168,85,247,0.25)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${broadcastMsg.trim() ? 'rgba(168,85,247,0.4)' : 'rgba(255,255,255,0.1)'}`,
                  color: broadcastMsg.trim() ? '#a855f7' : 'rgba(255,255,255,0.2)',
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: broadcastMsg.trim() ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap',
                }}
              >
                Send
              </button>
            </div>
            {broadcastSent && (
              <div
                className="mt-2 rounded-xl px-3 py-2 flex items-center gap-2 anim-fade-in"
                style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)' }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" className="w-3.5 h-3.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{ fontSize: 12, color: '#22c55e', fontWeight: 700 }}>
                  Broadcast sent to all attendees
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Gates */}
      {activeTab === 'gates' && (
        <div className="px-5 anim-fade-in mb-6">
          <div className="flex flex-col gap-2">
            {gates.map((gate, i) => {
              const color = getStatusColor(gate.status)
              return (
                <div key={gate.id} className={`glass-card rounded-2xl p-4 anim-fade-in-up delay-${i * 50}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="rounded-xl flex items-center justify-center"
                      style={{ width: 38, height: 38, background: `${color}15`, border: `1px solid ${color}25` }}
                    >
                      <span style={{ fontSize: 15, fontWeight: 900, color }}>{gate.name.split(' ')[1]}</span>
                    </div>
                    <div className="flex-1">
                      <div style={{ fontSize: 14, fontWeight: 800 }}>{gate.name}</div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 1 }}>{gate.location}</div>
                    </div>
                    <div
                      className="px-2.5 py-1 rounded-full"
                      style={{ background: `${color}15`, border: `1px solid ${color}25`, color, fontSize: 12, fontWeight: 800 }}
                    >
                      {gate.density}%
                    </div>
                  </div>
                  <div className="rounded-full overflow-hidden mb-2" style={{ height: 6, background: 'rgba(255,255,255,0.07)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${gate.density}%`,
                        background: `linear-gradient(90deg, ${color}80, ${color})`,
                        boxShadow: `0 0 8px ${color}50`,
                        transition: 'width 0.8s ease',
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    {[
                      { label: 'Status', value: getStatusLabel(gate.status) },
                      { label: 'Trend', value: gate.trend === 'up' ? '↑ Rising' : gate.trend === 'down' ? '↓ Falling' : '→ Stable' },
                      { label: 'Traffic', value: gate.status },
                    ].map(d => (
                      <div key={d.label} className="text-center">
                        <div style={{ fontSize: 11, fontWeight: 700, color }}>{d.value}</div>
                        <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 1 }}>{d.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tab: Alerts */}
      {activeTab === 'alerts' && (
        <div className="px-5 anim-fade-in mb-6">
          <div className="flex flex-col gap-2">
            {alerts.map((alert, i) => {
              const COLOR_MAP = {
                critical: { accent: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
                warning: { accent: '#f97316', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.2)' },
                info: { accent: '#38bdf8', bg: 'rgba(56,189,248,0.06)', border: 'rgba(56,189,248,0.15)' },
              }
              const c = COLOR_MAP[alert.type]
              return (
                <div
                  key={alert.id}
                  className={`rounded-xl p-3 anim-slide-right delay-${i * 40}`}
                  style={{ background: c.bg, border: `1px solid ${c.border}` }}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className="rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ width: 28, height: 28, background: `${c.accent}20`, marginTop: 1 }}
                    >
                      <span style={{ fontSize: 12, color: c.accent, fontWeight: 900, textTransform: 'uppercase' }}>
                        {alert.type[0].toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.85)', margin: 0, lineHeight: 1.4 }}>
                        {alert.message}
                      </p>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 3, fontWeight: 500 }}>
                        {alert.location} · {alert.time}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Broadcast */}
          <div
            className="mt-4 rounded-2xl p-4"
            style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)' }}
          >
            <h4 style={{ fontSize: 11, fontWeight: 800, color: '#a855f7', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10, marginTop: 0 }}>
              Send Broadcast
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={broadcastMsg}
                onChange={e => setBroadcastMsg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleBroadcast()}
                placeholder="Stadium-wide message…"
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(168,85,247,0.25)',
                  borderRadius: 10,
                  padding: '8px 12px',
                  color: 'white',
                  fontSize: 13,
                  fontFamily: 'inherit',
                  fontWeight: 500,
                  outline: 'none',
                }}
              />
              <button
                onClick={handleBroadcast}
                disabled={!broadcastMsg.trim()}
                className="tap-effect"
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  background: broadcastMsg.trim() ? 'rgba(168,85,247,0.25)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${broadcastMsg.trim() ? 'rgba(168,85,247,0.4)' : 'rgba(255,255,255,0.1)'}`,
                  color: broadcastMsg.trim() ? '#a855f7' : 'rgba(255,255,255,0.2)',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: broadcastMsg.trim() ? 'pointer' : 'not-allowed',
                }}
              >
                Send
              </button>
            </div>
            {broadcastSent && (
              <p className="anim-fade-in" style={{ fontSize: 11, color: '#22c55e', fontWeight: 700, marginTop: 8, marginBottom: 0 }}>
                Broadcast sent successfully
              </p>
            )}
          </div>
        </div>
      )}

      <div className="px-5 pb-4">
        <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)', textAlign: 'center', fontWeight: 500 }}>
          Admin view · Last refresh {lastRefresh.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}
