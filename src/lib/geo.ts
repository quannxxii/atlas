import {
  COUNTRIES,
  SECTOR_MAP,
  type ArcLink,
  type Company,
  type RegionId,
  type SectorId,
} from '../data/meta'

export type { ArcLink }

export function countryName(code: string) {
  return COUNTRIES[code]?.ru ?? code
}

export function regionOf(company: Company): RegionId | undefined {
  return COUNTRIES[company.country]?.region
}

export function formatEmployees(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} млн`
  if (n >= 1000) return `${Math.round(n / 100) / 10} тыс.`
  return String(n)
}

export function formatYear(n: number) {
  return String(n)
}

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function spreadCompanies(list: Company[]): Company[] {
  const buckets = new Map<string, Company[]>()
  for (const c of list) {
    const key = `${c.lat.toFixed(2)}|${c.lng.toFixed(2)}`
    const arr = buckets.get(key)
    if (arr) arr.push(c)
    else buckets.set(key, [c])
  }

  const out: Company[] = []
  for (const group of buckets.values()) {
    if (group.length === 1) {
      out.push(group[0])
      continue
    }
    const n = group.length
    group.forEach((c, i) => {
      const angle = (i / n) * Math.PI * 2 + (hash(c.id) % 40) / 80
      const radius = 0.05 + Math.min(n, 14) * 0.012
      out.push({
        ...c,
        lat: c.lat + Math.sin(angle) * radius,
        lng: c.lng + Math.cos(angle) * radius,
      })
    })
  }
  return out
}

function toRad(d: number) {
  return (d * Math.PI) / 180
}

export function haversine(a: Company, b: Company) {
  const R = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)))
}

export function sectorArcs(selected: Company, pool: Company[], limit = 7): ArcLink[] {
  const color = SECTOR_MAP[selected.sector].color
  return pool
    .filter((c) => c.sector === selected.sector && c.id !== selected.id)
    .sort((a, b) => haversine(selected, a) - haversine(selected, b))
    .slice(0, limit)
    .map((c) => ({
      startLat: selected.lat,
      startLng: selected.lng,
      endLat: c.lat,
      endLng: c.lng,
      color,
    }))
}

export function filterCompanies(
  list: Company[],
  opts: {
    query: string
    sectors: SectorId[]
    region: RegionId | 'all'
    year: number
  },
) {
  const q = opts.query.trim().toLowerCase()
  return list.filter((c) => {
    if (c.founded > opts.year) return false
    if (opts.sectors.length && !opts.sectors.includes(c.sector)) return false
    if (opts.region !== 'all' && regionOf(c) !== opts.region) return false
    if (!q) return true
    const hay = `${c.name} ${c.city} ${countryName(c.country)} ${c.country} ${SECTOR_MAP[c.sector].ru} ${SECTOR_MAP[c.sector].en}`.toLowerCase()
    return hay.includes(q)
  })
}

export type Hub = {
  key: string
  city: string
  country: string
  count: number
  employees: number
  lat: number
  lng: number
}

export function cityHubs(list: Company[]): Hub[] {
  const map = new Map<string, Hub>()
  for (const c of list) {
    const key = `${c.city}|${c.country}`
    const prev = map.get(key)
    if (prev) {
      prev.count += 1
      prev.employees += c.employees
      prev.lat = (prev.lat * (prev.count - 1) + c.lat) / prev.count
      prev.lng = (prev.lng * (prev.count - 1) + c.lng) / prev.count
    } else {
      map.set(key, {
        key,
        city: c.city,
        country: c.country,
        count: 1,
        employees: c.employees,
        lat: c.lat,
        lng: c.lng,
      })
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || b.employees - a.employees)
}

export function uniqueCountries(list: Company[]) {
  return new Set(list.map((c) => c.country)).size
}

export function pointAltitude(employees: number) {
  const log = Math.log10(Math.max(employees, 80))
  return Math.min(0.09, 0.006 + (log - 1.9) * 0.018)
}

export function pointRadius(employees: number) {
  const log = Math.log10(Math.max(employees, 80))
  return Math.min(0.55, 0.12 + (log - 1.9) * 0.09)
}
