import { useEffect, useMemo, useRef, useState } from 'react'
import Globe from 'react-globe.gl'
import type { GlobeMethods } from 'react-globe.gl'
import { SECTOR_MAP, type ArcLink, type Company } from '../data/meta'
import { pointAltitude, pointRadius } from '../lib/geo'

const EARTH =
  'https://cdn.jsdelivr.net/npm/three-globe@2.44.1/example/img/earth-night.jpg'
const SKY =
  'https://cdn.jsdelivr.net/npm/three-globe@2.44.1/example/img/night-sky.png'

type Props = {
  companies: Company[]
  selected: Company | null
  hovered: Company | null
  arcs: ArcLink[]
  density: boolean
  onSelect: (company: Company | null) => void
  onHover: (company: Company | null) => void
}

export function GlobeView({
  companies,
  selected,
  hovered,
  arcs,
  density,
  onSelect,
  onHover,
}: Props) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const ready = useRef(false)

  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    const g = globeRef.current
    if (!g || !ready.current) return
    const controls = g.controls()
    controls.autoRotate = !selected
    controls.autoRotateSpeed = 0.32
    controls.enableDamping = true
    controls.dampingFactor = 0.075
    if (selected) {
      g.pointOfView({ lat: selected.lat, lng: selected.lng, altitude: 1.42 }, 1200)
    }
  }, [selected])

  const focus = selected ?? hovered
  const rings = useMemo(() => (focus ? [focus] : []), [focus])
  const labels = useMemo(() => (selected ? [selected] : []), [selected])

  const pointColor = (obj: object) => {
    const c = obj as Company
    const base = SECTOR_MAP[c.sector].color
    if (!selected) return base
    if (c.id === selected.id) return '#f8fafc'
    if (c.sector === selected.sector) return base
    return 'rgba(148, 163, 184, 0.18)'
  }

  if (!size.w) return <div className="globe-stage" />

  return (
    <div className="globe-stage">
      <Globe
        ref={globeRef}
        width={size.w}
        height={size.h}
        backgroundColor="#030712"
        backgroundImageUrl={SKY}
        globeImageUrl={EARTH}
        showAtmosphere
        atmosphereColor="#67e8f9"
        atmosphereAltitude={0.22}
        showGraticules
        pointsData={density ? [] : companies}
        pointLat="lat"
        pointLng="lng"
        pointColor={pointColor}
        pointAltitude={(d) => pointAltitude((d as Company).employees)}
        pointRadius={(d) => pointRadius((d as Company).employees)}
        pointLabel={(d) => {
          const c = d as Company
          return `<div class="tip"><strong>${c.name}</strong><span>${c.city}</span></div>`
        }}
        pointsTransitionDuration={400}
        onPointClick={(d) => onSelect(d as Company)}
        onPointHover={(d) => onHover((d as Company) ?? null)}
        hexBinPointsData={density ? companies : []}
        hexBinPointLat="lat"
        hexBinPointLng="lng"
        hexBinPointWeight={(d) => Math.log10(Math.max((d as Company).employees, 10))}
        hexBinResolution={3}
        hexTopColor={() => 'rgba(94, 234, 212, 0.82)'}
        hexSideColor={() => 'rgba(14, 116, 144, 0.45)'}
        hexAltitude={(d) => Math.min(0.38, 0.02 + d.sumWeight * 0.012)}
        hexLabel={(d) => {
          const n = d.points.length
          return `<div class="tip"><strong>${n} компаний</strong><span>кластер плотности</span></div>`
        }}
        onHexClick={(bin) => {
          const top = [...bin.points].sort(
            (a, b) => (b as Company).employees - (a as Company).employees,
          )[0] as Company | undefined
          if (top) onSelect(top)
        }}
        arcsData={arcs}
        arcColor="color"
        arcStroke={0.55}
        arcDashLength={0.35}
        arcDashGap={0.55}
        arcDashAnimateTime={1600}
        arcAltitudeAutoScale={0.42}
        ringsData={rings}
        ringLat="lat"
        ringLng="lng"
        ringColor={() => (t: number) => `rgba(94, 234, 212, ${1 - t})`}
        ringMaxRadius={3.6}
        ringPropagationSpeed={2.6}
        ringRepeatPeriod={900}
        labelsData={labels}
        labelLat="lat"
        labelLng="lng"
        labelText="name"
        labelSize={1.35}
        labelDotRadius={0.18}
        labelColor={() => '#ecfeff'}
        labelAltitude={0.018}
        labelResolution={2}
        onGlobeClick={() => onSelect(null)}
        onGlobeReady={() => {
          ready.current = true
          const g = globeRef.current
          if (!g) return
          g.pointOfView({ lat: 21, lng: 28, altitude: 2.38 }, 0)
          g.controls().autoRotate = true
          g.controls().autoRotateSpeed = 0.32
          g.controls().enableDamping = true
        }}
      />
    </div>
  )
}
