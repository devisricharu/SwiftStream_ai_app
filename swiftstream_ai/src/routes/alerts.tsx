import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useStadium } from '../lib/context'
import type { Alert } from '../lib/simulation'

export const Route = createFileRoute('/alerts')({
  component: Alerts,
})

function BackArrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
}

function AlertTypeIcon({ type }: { type: Alert['type'] }) {
  if (type === 'critical') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" className="w-4 h-4">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    )
  }
  if (type === 'warning') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" className="w-4 h-4">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" className="w-4 h-4">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}

const ALERT_COLORS: Record<Alert['type'], { bg: string; border: string; accent: string; badge: string }> = {
  critical: {
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.25)',
    accent: '#ef4444',
    badge: 'rgba(239,68,68,0.15)',
  },
  warning: {
    bg: 'rgba(249,115,22,0.08)',
    border: 'rgba(249,115,22,0.25)',
    accent: '#f97316',
    badge: 'rgba(249,115,22,0.15)',
  },
  info: {
    bg: 'rgba(56,189,248,0.06)',
    border: 'rgba(56,189,248,0.18)',
    accent: '#38bdf8',
    badge: 'rgba(56,189,248,0.12)',
  },
}

const PRIORITY_ORDER: Record<Alert['type'], number> = { critical: 0, warning: 1, info: 2 }

export default function Alerts() {
  const { alerts, isRefreshing, refresh, lastRefresh } = useStadium()
  const [filter, setFilter] = useState<'all' | Alert['type']>('all')
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())

  const filtered = alerts
    .filter(a => !dismissed.has(a.id))
    .filter(a => filter === 'all' || a.type === filter)
    .sort((a, b) => PRIORITY_ORDER[a.type] - PRIORITY_ORDER[b.type])

  const criticalCount = alerts.filter(a => a.type === 'critical' && !dismissed.has(a.id)).length
  const warningCount = alerts.filter(a => a.type === 'warning' && !dismissed.has(a.id)).length
  const infoCount = alerts.filter(a => a.type === 'info' && !dismissed.has(a.id)).length

  return (
    <div
      className="page-enter min-h-screen"
      style={{ background: 'linear-gradient(160deg, #150d1e 0%, #0f172a 50%)' }}
    >
      {/* Header */}
      <div className="px-5 pt-12 pb-5 flex items-center gap-3">
        <Link to="/" className="tap-effect" style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center' }}>
          <BackArrow />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 style={{ fontSize: 20, fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>
              Alerts
            </h1>
            {criticalCount > 0 && (
              <span
                className="pulse-red rounded-full"
                style={{
                  width: 20,
                  height: 20,
                  background: '#ef4444',
                  color: 'white',
                  fontSize: 10,
                  fontWeight: 900,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {criticalCount}
              </span>
            )}
          </div>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '2px 0 0', fontWeight: 500 }}>
            Real-time stadium notifications
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={isRefreshing}
          className="tap-effect"
          style={{
            padding: '8px 14px',
            borderRadius: 999,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.6)',
            fontSize: 12,
            fontWeight: 700,
            cursor: isRefreshing ? 'not-allowed' : 'pointer',
          }}
        >
          {isRefreshing ? '…' : 'Refresh'}
        </button>
      </div>

      {/* Summary Pills */}
      <div className="px-5 flex gap-2 mb-5">
        {[
          { type: 'critical' as const, count: criticalCount, label: 'Critical', color: '#ef4444' },
          { type: 'warning' as const, count: warningCount, label: 'Warning', color: '#f97316' },
          { type: 'info' as const, count: infoCount, label: 'Info', color: '#38bdf8' },
        ].map(p => (
          <div
            key={p.type}
            className="glass-card rounded-xl px-3 py-2 flex items-center gap-2"
            style={{ borderColor: `${p.color}20` }}
          >
            <span style={{ fontSize: 16, fontWeight: 900, color: p.color }}>{p.count}</span>
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: 700, letterSpacing: '0.05em' }}>{p.label}</span>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="px-5 mb-4 flex gap-2 overflow-x-auto">
        {[
          { key: 'all', label: 'All' },
          { key: 'critical', label: 'Critical' },
          { key: 'warning', label: 'Warnings' },
          { key: 'info', label: 'Info' },
        ].map(({ key, label }) => {
          const isActive = filter === key
          const colors: Record<string, string> = {
            all: '#22c55e',
            critical: '#ef4444',
            warning: '#f97316',
            info: '#38bdf8',
          }
          const c = colors[key]
          return (
            <button
              key={key}
              onClick={() => setFilter(key as typeof filter)}
              className="tap-effect flex-shrink-0"
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
                background: isActive ? c : 'rgba(255,255,255,0.06)',
                color: isActive ? (key === 'all' ? '#0f172a' : 'white') : 'rgba(255,255,255,0.5)',
                border: isActive ? 'none' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* Alert List */}
      <div className="px-5 flex flex-col gap-3 mb-6">
        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 flex flex-col items-center justify-center">
            <div style={{ fontSize: 40, marginBottom: 12 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" className="w-12 h-12">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.3)' }}>No active alerts</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', marginTop: 4 }}>All clear in this category</div>
          </div>
        ) : (
          filtered.map((alert, i) => {
            const colors = ALERT_COLORS[alert.type]
            return (
              <div
                key={alert.id}
                className={`anim-slide-right delay-${i * 50} rounded-2xl p-4 relative overflow-hidden`}
                style={{
                  background: colors.bg,
                  border: `1px solid ${colors.border}`,
                }}
              >
                {alert.isNew && (
                  <div
                    className="absolute top-0 left-0 bottom-0 rounded-l-2xl"
                    style={{ width: 3, background: colors.accent }}
                  />
                )}
                <div className="flex items-start gap-3">
                  <div
                    className="rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ width: 34, height: 34, background: colors.badge }}
                  >
                    <AlertTypeIcon type={alert.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span
                        className="px-1.5 py-0.5 rounded-full"
                        style={{
                          background: colors.badge,
                          color: colors.accent,
                          fontSize: 9,
                          fontWeight: 800,
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                        }}
                      >
                        {alert.type}
                      </span>
                      {alert.isNew && (
                        <span
                          className="px-1.5 py-0.5 rounded-full"
                          style={{
                            background: 'rgba(34,197,94,0.15)',
                            color: '#22c55e',
                            fontSize: 9,
                            fontWeight: 800,
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                          }}
                        >
                          NEW
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.9)', margin: 0, lineHeight: 1.5 }}>
                      {alert.message}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>
                        {alert.location}
                      </div>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)' }}>·</span>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>
                        {alert.time}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setDismissed(prev => new Set([...prev, alert.id]))}
                    className="tap-effect flex-shrink-0"
                    style={{ color: 'rgba(255,255,255,0.2)', padding: 4 }}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      <div className="px-5 mb-2">
        <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)', textAlign: 'center', fontWeight: 500 }}>
          Last updated {lastRefresh.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}
