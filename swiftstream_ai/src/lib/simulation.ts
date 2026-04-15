// SwiftStream AI – Simulation Engine

export type CrowdStatus = 'low' | 'medium' | 'high' | 'critical'

export interface Gate {
  id: string
  name: string
  density: number
  status: CrowdStatus
  trend: 'up' | 'down' | 'stable'
  location: string
  isOpen: boolean
}

export interface FoodStall {
  id: string
  name: string
  location: string
  type: string
  peopleCount: number
  serviceRate: number
  waitTime: number
  isRecommended: boolean
  emoji: string
}

export interface Alert {
  id: string
  message: string
  type: 'critical' | 'warning' | 'info'
  location: string
  time: string
  isNew: boolean
}

export interface StadiumSection {
  id: string
  name: string
  density: number
  capacity: number
  status: CrowdStatus
}

export interface StadiumNode {
  id: string
  label: string
  type: 'gate' | 'section' | 'food' | 'exit' | 'seat'
}

export type GraphEdge = [string, string, number]

export const stadiumNodes: Record<string, StadiumNode> = {
  seat: { id: 'seat', label: 'Your Seat', type: 'seat' },
  gate_a: { id: 'gate_a', label: 'Gate A', type: 'gate' },
  gate_b: { id: 'gate_b', label: 'Gate B', type: 'gate' },
  gate_c: { id: 'gate_c', label: 'Gate C', type: 'gate' },
  gate_d: { id: 'gate_d', label: 'Gate D', type: 'gate' },
  gate_e: { id: 'gate_e', label: 'Gate E', type: 'gate' },
  gate_f: { id: 'gate_f', label: 'Gate F', type: 'gate' },
  sec_north: { id: 'sec_north', label: 'North Stand', type: 'section' },
  sec_south: { id: 'sec_south', label: 'South Stand', type: 'section' },
  sec_east: { id: 'sec_east', label: 'East Wing', type: 'section' },
  sec_west: { id: 'sec_west', label: 'West Wing', type: 'section' },
  food_1: { id: 'food_1', label: 'Food Court A', type: 'food' },
  food_2: { id: 'food_2', label: 'Food Court B', type: 'food' },
  main_exit: { id: 'main_exit', label: 'Main Exit', type: 'exit' },
}

export const baseEdges: GraphEdge[] = [
  ['seat', 'sec_north', 2],
  ['seat', 'sec_south', 3],
  ['seat', 'sec_east', 2],
  ['seat', 'sec_west', 4],
  ['sec_north', 'gate_a', 3],
  ['sec_north', 'gate_b', 2],
  ['sec_north', 'food_1', 2],
  ['sec_north', 'sec_east', 2],
  ['sec_south', 'gate_c', 2],
  ['sec_south', 'gate_d', 3],
  ['sec_south', 'food_2', 2],
  ['sec_south', 'sec_west', 2],
  ['sec_east', 'gate_e', 2],
  ['sec_east', 'gate_b', 3],
  ['sec_east', 'food_1', 3],
  ['sec_west', 'gate_f', 2],
  ['sec_west', 'gate_c', 3],
  ['sec_west', 'food_2', 3],
  ['gate_a', 'main_exit', 2],
  ['gate_b', 'main_exit', 3],
  ['gate_c', 'main_exit', 3],
  ['gate_d', 'main_exit', 2],
  ['gate_e', 'main_exit', 4],
  ['gate_f', 'main_exit', 2],
  ['food_1', 'food_2', 4],
]

export function getCrowdStatus(density: number): CrowdStatus {
  if (density < 30) return 'low'
  if (density < 60) return 'medium'
  if (density < 80) return 'high'
  return 'critical'
}

export function getStatusColor(status: CrowdStatus): string {
  switch (status) {
    case 'low': return '#22c55e'
    case 'medium': return '#eab308'
    case 'high': return '#f97316'
    case 'critical': return '#ef4444'
  }
}

export function getStatusLabel(status: CrowdStatus): string {
  switch (status) {
    case 'low': return 'Clear'
    case 'medium': return 'Moderate'
    case 'high': return 'Busy'
    case 'critical': return 'Critical'
  }
}

let gateSeed = [78, 23, 45, 67, 12, 55]

export function shiftGateSeed() {
  gateSeed = gateSeed.map(b => Math.min(98, Math.max(5, b + (Math.random() - 0.48) * 22)))
}

export function generateGates(): Gate[] {
  const configs = [
    { name: 'Gate A', location: 'North', id: 'gate_a' },
    { name: 'Gate B', location: 'North-East', id: 'gate_b' },
    { name: 'Gate C', location: 'South', id: 'gate_c' },
    { name: 'Gate D', location: 'South-East', id: 'gate_d' },
    { name: 'Gate E', location: 'East', id: 'gate_e' },
    { name: 'Gate F', location: 'West', id: 'gate_f' },
  ]

  return configs.map((cfg, i) => {
    const jitter = (Math.random() - 0.5) * 6
    const density = Math.round(Math.min(99, Math.max(3, gateSeed[i] + jitter)))
    const prevDensity = gateSeed[i]
    const trend: Gate['trend'] =
      density > prevDensity + 3 ? 'up' : density < prevDensity - 3 ? 'down' : 'stable'
    return {
      ...cfg,
      density,
      status: getCrowdStatus(density),
      trend,
      isOpen: true,
    }
  })
}

export function generateSections(): StadiumSection[] {
  const sections = [
    { id: 'north', name: 'North Stand', capacity: 12400 },
    { id: 'south', name: 'South Stand', capacity: 11800 },
    { id: 'east', name: 'East Wing', capacity: 9200 },
    { id: 'west', name: 'West Wing', capacity: 9600 },
  ]
  return sections.map(s => {
    const density = Math.round(30 + Math.random() * 55)
    return { ...s, density, status: getCrowdStatus(density) }
  })
}

export function generateFoodStalls(): FoodStall[] {
  const stalls = [
    { id: 'fs1', name: 'The Kick-Off Grill', location: 'North Stand – L2', type: 'Burgers & Grill', serviceRate: 8, emoji: '🍔' },
    { id: 'fs2', name: 'Noodle Rush', location: 'East Wing – L1', type: 'Asian Cuisine', serviceRate: 12, emoji: '🍜' },
    { id: 'fs3', name: 'Pie & Pint Corner', location: 'South Stand – L1', type: 'Pies & Drinks', serviceRate: 15, emoji: '🥧' },
    { id: 'fs4', name: 'Pizza Zone', location: 'West Wing – L2', type: 'Pizza', serviceRate: 6, emoji: '🍕' },
    { id: 'fs5', name: 'Snack Attack', location: 'North Stand – L1', type: 'Snacks & Drinks', serviceRate: 20, emoji: '🥤' },
    { id: 'fs6', name: 'The Green Byte', location: 'East Wing – L2', type: 'Vegan & Healthy', serviceRate: 10, emoji: '🥗' },
  ]

  const peopleCounts = stalls.map(() => Math.round(4 + Math.random() * 45))
  const stallsWithData = stalls.map((s, i) => ({
    ...s,
    peopleCount: peopleCounts[i],
    waitTime: Math.round(peopleCounts[i] / s.serviceRate),
    isRecommended: false,
  }))

  const minWait = Math.min(...stallsWithData.map(s => s.waitTime))
  return stallsWithData.map(s => ({ ...s, isRecommended: s.waitTime === minWait }))
}

const alertPool: Array<Omit<Alert, 'id' | 'time' | 'isNew'>> = [
  { message: 'Section B critically overcrowded — avoid North Stand Level 1', type: 'critical', location: 'Section B' },
  { message: 'Gate D opened — capacity now at 45%, rerouting recommended', type: 'info', location: 'Gate D' },
  { message: 'Crowd surge detected near Gate A — security deployed', type: 'warning', location: 'Gate A' },
  { message: 'Food Court North understaffed — wait times increasing', type: 'warning', location: 'Food Court North' },
  { message: 'Medical team responding to Section F, Row 12', type: 'critical', location: 'Section F' },
  { message: 'Halftime in 5 minutes — prepare for crowd movement', type: 'info', location: 'Stadium Wide' },
  { message: 'Emergency exit Route C cleared — all clear', type: 'info', location: 'Route C' },
  { message: 'Pyrotechnic display at 20:30 — stand clear of Zone 7', type: 'warning', location: 'Zone 7' },
  { message: 'VIP entrance via Gate F now exclusive — redirect fans to Gate B', type: 'info', location: 'Gate F' },
  { message: 'Barrier failure reported at West Wing concourse — repair underway', type: 'warning', location: 'West Wing' },
]

const timeLabels = ['Just now', '1m ago', '3m ago', '6m ago', '9m ago', '12m ago', '16m ago', '20m ago', '24m ago', '30m ago']

export function generateAlerts(): Alert[] {
  const count = 5 + Math.floor(Math.random() * 4)
  const shuffled = [...alertPool].sort(() => Math.random() - 0.5).slice(0, count)
  return shuffled.map((a, i) => ({
    ...a,
    id: `alert_${i}_${Date.now()}`,
    time: timeLabels[i] || `${10 + i * 4}m ago`,
    isNew: i < 2,
  }))
}

export interface PathResult {
  path: string[]
  pathLabels: string[]
  totalWeight: number
  avoided: string[]
  recommendation: string
  estimatedTime: number
}

export function dijkstra(
  start: string,
  end: string,
  gates: Gate[]
): PathResult {
  const crowdDensities: Record<string, number> = {}
  gates.forEach(g => { crowdDensities[g.id] = g.density })

  const graph: Record<string, Array<{ node: string; weight: number }>> = {}
  Object.keys(stadiumNodes).forEach(n => { graph[n] = [] })

  baseEdges.forEach(([from, to, base]) => {
    const toPenalty = ((crowdDensities[to] || 0) / 100) * 6
    const fromPenalty = ((crowdDensities[from] || 0) / 100) * 6
    graph[from].push({ node: to, weight: base + toPenalty })
    graph[to].push({ node: from, weight: base + fromPenalty })
  })

  const dist: Record<string, number> = {}
  const prev: Record<string, string | null> = {}
  const visited = new Set<string>()

  Object.keys(stadiumNodes).forEach(n => {
    dist[n] = Infinity
    prev[n] = null
  })
  dist[start] = 0

  const queue = Object.keys(stadiumNodes)

  while (queue.length > 0) {
    const u = queue.reduce((min, n) => dist[n] < dist[min] ? n : min, queue[0])
    queue.splice(queue.indexOf(u), 1)
    if (u === end || dist[u] === Infinity) break
    visited.add(u)
    graph[u].forEach(({ node: v, weight }) => {
      if (!visited.has(v)) {
        const alt = dist[u] + weight
        if (alt < dist[v]) {
          dist[v] = alt
          prev[v] = u
        }
      }
    })
  }

  const path: string[] = []
  let curr: string | null = end
  while (curr !== null) {
    path.unshift(curr)
    curr = prev[curr]
  }

  const gateIds = ['gate_a', 'gate_b', 'gate_c', 'gate_d', 'gate_e', 'gate_f']
  const avoided = gateIds
    .filter(g => !path.includes(g) && (crowdDensities[g] || 0) > 65)
    .map(g => stadiumNodes[g]?.label || g)

  const exitGate = path.filter(n => gateIds.includes(n)).pop()
  const exitLabel = exitGate ? stadiumNodes[exitGate]?.label : 'direct route'
  const exitDensity = exitGate ? (crowdDensities[exitGate] || 0) : 0

  let recommendation = ''
  if (avoided.length > 0) {
    recommendation = `Avoiding ${avoided.join(' & ')} (high traffic). Routing via ${exitLabel} — ${exitDensity < 40 ? 'clear path' : 'moderate flow'}.`
  } else {
    recommendation = `Optimal path via ${exitLabel}. ${exitDensity < 40 ? 'Smooth, clear route.' : 'Expect moderate flow at exit.'}`
  }

  return {
    path,
    pathLabels: path.map(n => stadiumNodes[n]?.label || n),
    totalWeight: Math.round((dist[end] || 0) * 10) / 10,
    avoided,
    recommendation,
    estimatedTime: Math.round(((dist[end] || 0) * 1.8) + 1),
  }
}

export function getPrediction(gate: Gate): string {
  if (gate.density > 75) return `Crowd eases in ~${7 + Math.floor(Math.random() * 8)}m`
  if (gate.density < 35) return `Clear for next ~${10 + Math.floor(Math.random() * 10)}m`
  return `Peak traffic in ~${4 + Math.floor(Math.random() * 8)}m`
}

export function getAIBestVisitTime(stall: FoodStall): string {
  const mins = [5, 10, 15, 20, 25]
  const pick = mins[Math.floor(Math.random() * mins.length)]
  const now = new Date()
  now.setMinutes(now.getMinutes() + pick)
  return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}
