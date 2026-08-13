import { useEffect, useMemo, useRef } from 'react'
import { COMPANIES } from '../data/companies'
import { COUNTRIES, REGIONS, SECTORS, SECTOR_MAP, type Company, type RegionId, type SectorId } from '../data/meta'
import { cityHubs, countryName, formatEmployees, uniqueCountries, type Hub } from '../lib/geo'

type Props = {
  query: string
  onQuery: (v: string) => void
  sectors: SectorId[]
  onToggleSector: (id: SectorId) => void
  region: RegionId | 'all'
  onRegion: (v: RegionId | 'all') => void
  year: number
  onYear: (v: number) => void
  density: boolean
  onDensity: (v: boolean) => void
  selected: Company | null
  onSelect: (c: Company | null) => void
  visible: Company[]
  boot: boolean
  onSkipBoot: () => void
}

export function Hud(props: Props) {
  return (
    <div className="hud">
      {props.boot && <Boot onSkip={props.onSkipBoot} />}
      <TopBar {...props} />
      <Filters {...props} />
      <RightPane {...props} />
      <BottomBar {...props} />
    </div>
  )
}

function Boot({ onSkip }: { onSkip: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') onSkip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onSkip])

  return (
    <button className="boot" onClick={onSkip} type="button">
      <div className="boot-frame">
        <p className="boot-kicker">orbital grid · v1.0</p>
        <h1>ATLAS</h1>
        <p className="boot-sub">Глобальный атлас IT-индустрии</p>
        <ul className="boot-log">
          <li>калибровка орбиты</li>
          <li>синхронизация {COMPANIES.length} узлов</li>
          <li>картография штаб-квартир</li>
          <li className="ok">канал открыт</li>
        </ul>
        <span className="boot-hint">нажмите, чтобы войти</span>
      </div>
    </button>
  )
}

function TopBar({
  query,
  onQuery,
  visible,
  onSelect,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 1) return []
    return visible.slice(0, 8)
  }, [query, visible])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault()
        inputRef.current?.focus()
      }
      if (e.key === 'Escape') {
        onSelect(null)
        inputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onSelect])

  return (
    <header className="top">
      <div className="brand">
        <span className="mark" />
        <div>
          <strong>ATLAS</strong>
          <small>IT WORLD GRID</small>
        </div>
      </div>

      <div className="search-wrap">
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches[0]) onSelect(matches[0])
          }}
          placeholder="Поиск компании, города, страны  ·  /"
          spellCheck={false}
        />
        {query && matches.length > 0 && (
          <ul className="suggest">
            {matches.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => onSelect(c)}>
                  <b>{c.name}</b>
                  <span>
                    {c.city} · {countryName(c.country)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="clock">
        <span>{visible.length} узлов</span>
        <span>{uniqueCountries(visible)} стран</span>
        <UtcClock />
      </div>
    </header>
  )
}

function UtcClock() {
  return <LiveClock />
}

function LiveClock() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const tick = () => {
      if (!ref.current) return
      ref.current.textContent = new Date().toISOString().slice(11, 19) + ' UTC'
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  return <span ref={ref} />
}

function Filters({
  sectors,
  onToggleSector,
  region,
  onRegion,
  density,
  onDensity,
  visible,
}: Props) {
  const counts = useMemo(() => {
    const map = new Map<SectorId, number>()
    for (const c of COMPANIES) map.set(c.sector, (map.get(c.sector) ?? 0) + 1)
    return map
  }, [])

  return (
    <aside className="panel left">
      <p className="panel-kicker">сектора</p>
      <ul className="sectors">
        {SECTORS.map((s) => {
          const on = sectors.length === 0 || sectors.includes(s.id)
          const n = counts.get(s.id) ?? 0
          return (
            <li key={s.id}>
              <button
                type="button"
                className={on && sectors.length ? 'on' : on ? '' : 'off'}
                onClick={() => onToggleSector(s.id)}
              >
                <i style={{ background: s.color }} />
                <span>{s.ru}</span>
                <em>{n}</em>
              </button>
            </li>
          )
        })}
      </ul>

      <p className="panel-kicker">регион</p>
      <select
        className="region"
        value={region}
        onChange={(e) => onRegion(e.target.value as RegionId | 'all')}
      >
        <option value="all">Весь мир · {visible.length}</option>
        {REGIONS.map((r) => (
          <option key={r.id} value={r.id}>
            {r.ru}
          </option>
        ))}
      </select>

      <button
        type="button"
        className={`density ${density ? 'on' : ''}`}
        onClick={() => onDensity(!density)}
      >
        {density ? 'Плотность · вкл' : 'Плотность · точки'}
      </button>
    </aside>
  )
}

function RightPane({ selected, onSelect, visible }: Props) {
  if (selected) return <CompanyCard company={selected} pool={visible} onSelect={onSelect} />
  return <Hubs companies={visible} onSelect={onSelect} />
}

function CompanyCard({
  company,
  pool,
  onSelect,
}: {
  company: Company
  pool: Company[]
  onSelect: (c: Company | null) => void
}) {
  const sector = SECTOR_MAP[company.sector]
  const related = pool
    .filter((c) => c.sector === company.sector && c.id !== company.id)
    .slice(0, 5)

  return (
    <aside className="panel right">
      <div className="card-head">
        <p className="panel-kicker">объект</p>
        <button type="button" className="ghost" onClick={() => onSelect(null)}>
          закрыть
        </button>
      </div>
      <h2>{company.name}</h2>
      <p className="badge" style={{ color: sector.color, borderColor: sector.color }}>
        {sector.ru}
      </p>
      <dl className="meta">
        <div>
          <dt>штаб-квартира</dt>
          <dd>
            {company.city}
            <br />
            {countryName(company.country)}
          </dd>
        </div>
        <div>
          <dt>основана</dt>
          <dd>{company.founded}</dd>
        </div>
        <div>
          <dt>сотрудники</dt>
          <dd>{formatEmployees(company.employees)}</dd>
        </div>
        <div>
          <dt>координаты</dt>
          <dd>
            {company.lat.toFixed(2)}° {company.lng.toFixed(2)}°
          </dd>
        </div>
      </dl>
      <a className="site" href={`https://${company.site}`} target="_blank" rel="noreferrer">
        {company.site}
      </a>
      {related.length > 0 && (
        <>
          <p className="panel-kicker">тот же сектор</p>
          <ul className="related">
            {related.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => onSelect(c)}>
                  {c.name}
                  <span>{c.city}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </aside>
  )
}

function Hubs({
  companies,
  onSelect,
}: {
  companies: Company[]
  onSelect: (c: Company) => void
}) {
  const hubs = useMemo(() => cityHubs(companies).slice(0, 10), [companies])
  return (
    <aside className="panel right">
      <p className="panel-kicker">хабы</p>
      <h2>Горячие точки</h2>
      <ul className="hubs">
        {hubs.map((h) => (
          <HubRow key={h.key} hub={h} companies={companies} onSelect={onSelect} />
        ))}
      </ul>
    </aside>
  )
}

function HubRow({
  hub,
  companies,
  onSelect,
}: {
  hub: Hub
  companies: Company[]
  onSelect: (c: Company) => void
}) {
  const top = companies
    .filter((c) => c.city === hub.city && c.country === hub.country)
    .sort((a, b) => b.employees - a.employees)[0]
  return (
    <li>
      <button type="button" onClick={() => top && onSelect(top)}>
        <b>
          {hub.city}
          <small>{COUNTRIES[hub.country]?.ru}</small>
        </b>
        <span>{hub.count}</span>
      </button>
    </li>
  )
}

function BottomBar({ year, onYear, visible }: Props) {
  const maxEmp = visible.reduce((s, c) => s + c.employees, 0)
  return (
    <footer className="bottom">
      <label className="year">
        <span>эпоха · до {year}</span>
        <input
          type="range"
          min={1960}
          max={2026}
          value={year}
          onChange={(e) => onYear(Number(e.target.value))}
        />
      </label>
      <p className="ticker">
        на орбите {visible.length} компаний · суммарно ~{formatEmployees(maxEmp)} сотрудников ·
        крутите глобус, кликайте узлы, фильтруйте сектора
      </p>
    </footer>
  )
}
