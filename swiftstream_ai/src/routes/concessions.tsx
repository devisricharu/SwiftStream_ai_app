import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useStadium } from '../lib/context'
import { getAIBestVisitTime, type FoodStall } from '../lib/simulation'

export const Route = createFileRoute('/concessions')({
  component: Concessions,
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

function WaitBar({ waitTime, maxTime }: { waitTime: number; maxTime: number }) {
  const pct = Math.min(100, (waitTime / maxTime) * 100)
  const color = waitTime <= 2 ? '#22c55e' : waitTime <= 4 ? '#eab308' : waitTime <= 7 ? '#f97316' : '#ef4444'
  return (
    <div className="flex items-center gap-2 mt-2">
      <div className="flex-1 rounded-full overflow-hidden" style={{ height: 5, background: 'rgba(255,255,255,0.07)' }}>
        <div
          className="h-full rounded-full bar-animated"
          style={{ width: `${pct}%`, background: color, transition: 'width 0.8s ease', boxShadow: `0 0 6px ${color}50` }}
        />
      </div>
      <span style={{ fontSize: 11, color, fontWeight: 700, minWidth: 36, textAlign: 'right' }}>
        {waitTime}m
      </span>
    </div>
  )
}

export default function Concessions() {
  const { foodStalls, isRefreshing, refresh, lastRefresh } = useStadium()
  const [selectedStall, setSelectedStall] = useState<FoodStall | null>(null)
  const [activeFilter, setActiveFilter] = useState<'all' | 'fast' | 'recommended'>('all')

  const maxWait = Math.max(...foodStalls.map(s => s.waitTime))
  const bestStall = foodStalls.find(s => s.isRecommended)

  const filtered = foodStalls.filter(stall => {
    if (activeFilter === 'fast') return stall.waitTime <= 3
    if (activeFilter === 'recommended') return stall.isRecommended
    return true
  })

  // Sort by wait time
  const sorted = [...filtered].sort((a, b) => a.waitTime - b.waitTime)

  return (
    <div
      className="page-enter min-h-screen"
      style={{ background: 'linear-gradient(160deg, #0d1a2d 0%, #0f172a 60%)' }}
    >
      {/* Header */}
      <div className="px-5 pt-12 pb-5 flex items-center gap-3">
        <Link to="/" className="tap-effect" style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center' }}>
          <BackArrow />
        </Link>
        <div className="flex-1">
          <h1 style={{ fontSize: 20, fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>
            Smart Concessions
          </h1>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '2px 0 0', fontWeight: 500 }}>
            Live queue times & AI recommendations
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={isRefreshing}
          className="tap-effect"
          style={{
            padding: '8px',
            borderRadius: '50%',
            background: 'rgba(234,179,8,0.12)',
            border: '1px solid rgba(234,179,8,0.25)',
            color: '#eab308',
            cursor: isRefreshing ? 'not-allowed' : 'pointer',
            opacity: isRefreshing ? 0.6 : 1,
          }}
        >
          <RefreshIcon spinning={isRefreshing} />
        </button>
      </div>

      {/* Best Pick Banner */}
      {bestStall && (
        <div className="px-5 mb-5 anim-fade-in-up">
          <div
            className="rounded-2xl p-4 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(234,179,8,0.15) 0%, rgba(234,179,8,0.05) 100%)',
              border: '1px solid rgba(234,179,8,0.3)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -15,
                right: -15,
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: 'rgba(234,179,8,0.1)',
                pointerEvents: 'none',
              }}
            />
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#eab308', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                    Recommended For You
                  </span>
                </div>
                <div style={{ fontSize: 16, fontWeight: 800 }}>{bestStall.name}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{bestStall.location}</div>
                <div className="flex items-center gap-3 mt-3">
                  <div
                    className="px-2.5 py-1 rounded-full"
                    style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e', fontSize: 11, fontWeight: 700 }}
                  >
                    {bestStall.waitTime}m wait
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>
                    {bestStall.peopleCount} people in queue
                  </div>
                </div>
              </div>
              <div
                className="rounded-2xl flex items-center justify-center"
                style={{ width: 56, height: 56, background: 'rgba(234,179,8,0.15)', fontSize: 26 }}
              >
                {bestStall.emoji}
              </div>
            </div>
            <div
              className="mt-3 pt-3 flex items-center gap-2"
              style={{ borderTop: '1px solid rgba(234,179,8,0.15)' }}
            >
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>
                Best visit time:
              </span>
              <span style={{ fontSize: 12, color: '#eab308', fontWeight: 700 }}>
                {getAIBestVisitTime(bestStall)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="px-5 mb-4 flex gap-2">
        {[
          { key: 'all', label: 'All Stalls' },
          { key: 'fast', label: 'Quick (≤3m)' },
          { key: 'recommended', label: 'Recommended' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveFilter(key as typeof activeFilter)}
            className="tap-effect"
            style={{
              padding: '6px 14px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
              background: activeFilter === key ? '#22c55e' : 'rgba(255,255,255,0.06)',
              color: activeFilter === key ? '#0f172a' : 'rgba(255,255,255,0.5)',
              border: activeFilter === key ? 'none' : '1px solid rgba(255,255,255,0.08)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stall List */}
      <div className="px-5 mb-5 flex flex-col gap-3">
        {sorted.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center">
            <div style={{ fontSize: 36, marginBottom: 12 }}>🍽</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>No stalls match this filter</div>
          </div>
        ) : (
          sorted.map((stall, i) => {
            const isSelected = selectedStall?.id === stall.id
            const waitColor =
              stall.waitTime <= 2 ? '#22c55e' :
              stall.waitTime <= 4 ? '#eab308' :
              stall.waitTime <= 7 ? '#f97316' : '#ef4444'

            return (
              <div key={stall.id} className={`anim-fade-in-up delay-${i * 50}`}>
                <button
                  onClick={() => setSelectedStall(isSelected ? null : stall)}
                  className="w-full glass-card rounded-2xl p-4 tap-effect text-left"
                  style={{
                    cursor: 'pointer',
                    borderColor: isSelected ? `${waitColor}35` : stall.isRecommended ? 'rgba(234,179,8,0.2)' : 'rgba(255,255,255,0.08)',
                    transition: 'all 0.2s',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ width: 48, height: 48, background: `${waitColor}12`, border: `1px solid ${waitColor}20`, fontSize: 22 }}
                    >
                      {stall.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div style={{ fontSize: 14, fontWeight: 800 }}>{stall.name}</div>
                        {stall.isRecommended && (
                          <span
                            className="px-1.5 py-0.5 rounded-full"
                            style={{ background: 'rgba(234,179,8,0.15)', color: '#eab308', fontSize: 8, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}
                          >
                            Best
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 1 }}>{stall.type} · {stall.location}</div>
                      <WaitBar waitTime={stall.waitTime} maxTime={maxWait} />
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div style={{ fontSize: 20, fontWeight: 900, color: waitColor, lineHeight: 1 }}>{stall.waitTime}m</div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>wait</div>
                    </div>
                  </div>

                  {/* Expanded Detail */}
                  {isSelected && (
                    <div
                      className="mt-4 pt-4 anim-fade-in"
                      style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}
                    >
                      <div className="grid grid-cols-3 gap-3 mb-3">
                        {[
                          { label: 'Queue', value: `${stall.peopleCount} ppl` },
                          { label: 'Service', value: `${stall.serviceRate}/min` },
                          { label: 'Best time', value: getAIBestVisitTime(stall) },
                        ].map(d => (
                          <div key={d.label} className="glass-card rounded-xl p-2.5 text-center">
                            <div style={{ fontSize: 13, fontWeight: 800, color: waitColor }}>{d.value}</div>
                            <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)', marginTop: 1, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{d.label}</div>
                          </div>
                        ))}
                      </div>
                      <div
                        className="rounded-xl p-3 flex items-start gap-2"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
                      >
                        <span style={{ fontSize: 12, color: '#22c55e', fontWeight: 800 }}>AI:</span>
                        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>
                          {stall.waitTime <= 2
                            ? `${stall.name} is your best option right now — head there immediately.`
                            : stall.waitTime <= 5
                            ? `Moderate wait at ${stall.name}. Best window is around ${getAIBestVisitTime(stall)}.`
                            : `High queue at ${stall.name}. Consider ${foodStalls.find(s => s.isRecommended && s.id !== stall.id)?.name || 'another stall'} for a shorter wait.`}
                        </span>
                      </div>
                    </div>
                  )}
                </button>
              </div>
            )
          })
        )}
      </div>

      {/* AI Timing Panel */}
      <div className="px-5 mb-6">
        <div
          className="glass-card-amber rounded-2xl p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <div
              className="rounded-full flex items-center justify-center"
              style={{ width: 26, height: 26, background: 'rgba(234,179,8,0.2)' }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2" className="w-3.5 h-3.5">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <span style={{ fontSize: 10, fontWeight: 800, color: '#eab308', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              AI Queue Prediction
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {[
              'Halftime approaching — expect surge at all stalls in ~5 minutes',
              `${bestStall?.name || 'Snack Attack'} will be least crowded until ${getAIBestVisitTime(foodStalls[0])}`,
              'Pizza Zone & Kick-Off Grill historically busiest during halftime',
            ].map((tip, i) => (
              <div key={i} className="flex items-start gap-2">
                <span
                  className="rounded-full mt-1.5 flex-shrink-0"
                  style={{ width: 4, height: 4, background: '#eab308', display: 'inline-block' }}
                />
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', margin: 0, lineHeight: 1.5, fontWeight: 500 }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-5 mb-2">
        <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)', textAlign: 'center', fontWeight: 500 }}>
          Last updated {lastRefresh.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}
