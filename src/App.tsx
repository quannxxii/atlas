import { useEffect, useMemo, useState } from 'react'
import { GlobeView } from './components/GlobeView'
import { Hud } from './components/Hud'
import { COMPANIES } from './data/companies'
import type { RegionId, SectorId } from './data/meta'
import { filterCompanies, sectorArcs, spreadCompanies } from './lib/geo'

const plotted = spreadCompanies(COMPANIES)

export default function App() {
  const [query, setQuery] = useState('')
  const [sectors, setSectors] = useState<SectorId[]>([])
  const [region, setRegion] = useState<RegionId | 'all'>('all')
  const [year, setYear] = useState(2026)
  const [density, setDensity] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [boot, setBoot] = useState(true)

  useEffect(() => {
    const id = window.setTimeout(() => setBoot(false), 4200)
    return () => window.clearTimeout(id)
  }, [])

  const visible = useMemo(
    () => filterCompanies(plotted, { query, sectors, region, year }),
    [query, sectors, region, year],
  )

  const selected = visible.find((c) => c.id === selectedId) ?? null
  const hovered = visible.find((c) => c.id === hoveredId) ?? null
  const arcs = selected ? sectorArcs(selected, visible) : []

  const toggleSector = (id: SectorId) => {
    setSectors((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id)
      return [...prev, id]
    })
  }

  return (
    <main className="app">
      <GlobeView
        companies={visible}
        selected={selected}
        hovered={hovered}
        arcs={arcs}
        density={density}
        onSelect={(c) => setSelectedId(c?.id ?? null)}
        onHover={(c) => setHoveredId(c?.id ?? null)}
      />
      <Hud
        query={query}
        onQuery={setQuery}
        sectors={sectors}
        onToggleSector={toggleSector}
        region={region}
        onRegion={setRegion}
        year={year}
        onYear={setYear}
        density={density}
        onDensity={setDensity}
        selected={selected}
        onSelect={(c) => setSelectedId(c?.id ?? null)}
        visible={visible}
        boot={boot}
        onSkipBoot={() => setBoot(false)}
      />
    </main>
  )
}
