export const SECTORS = [
  { id: 'ai', ru: 'ИИ', en: 'AI', color: '#f0abfc' },
  { id: 'cloud', ru: 'Облако', en: 'Cloud', color: '#7dd3fc' },
  { id: 'consumer', ru: 'Платформы', en: 'Platforms', color: '#fda4af' },
  { id: 'chip', ru: 'Чипы', en: 'Chips', color: '#fcd34d' },
  { id: 'cyber', ru: 'Кибербез', en: 'Cyber', color: '#6ee7b7' },
  { id: 'fintech', ru: 'Финтех', en: 'Fintech', color: '#bef264' },
  { id: 'saas', ru: 'SaaS', en: 'SaaS', color: '#a5b4fc' },
  { id: 'ecom', ru: 'E-com', en: 'E-com', color: '#fdba74' },
  { id: 'game', ru: 'Геймдев', en: 'Games', color: '#67e8f9' },
  { id: 'hw', ru: 'Железо', en: 'Hardware', color: '#cbd5e1' },
  { id: 'telco', ru: 'Связь', en: 'Telecom', color: '#5eead4' },
  { id: 'health', ru: 'Health', en: 'Health', color: '#86efac' },
  { id: 'mobility', ru: 'Мобильность', en: 'Mobility', color: '#f9a8d4' },
  { id: 'media', ru: 'Медиа', en: 'Media', color: '#d8b4fe' },
  { id: 'it', ru: 'IT-сервис', en: 'IT services', color: '#93c5fd' },
] as const

export type SectorId = (typeof SECTORS)[number]['id']

export const SECTOR_MAP = Object.fromEntries(
  SECTORS.map((s) => [s.id, s]),
) as Record<SectorId, (typeof SECTORS)[number]>

export const REGIONS = [
  { id: 'na', ru: 'Северная Америка' },
  { id: 'latam', ru: 'Латинская Америка' },
  { id: 'eu', ru: 'Европа' },
  { id: 'cis', ru: 'СНГ' },
  { id: 'mena', ru: 'Ближний Восток' },
  { id: 'af', ru: 'Африка' },
  { id: 'in', ru: 'Индия' },
  { id: 'ea', ru: 'Восточная Азия' },
  { id: 'sea', ru: 'Юго-Восточная Азия' },
  { id: 'oc', ru: 'Океания' },
] as const

export type RegionId = (typeof REGIONS)[number]['id']

export const COUNTRIES: Record<string, { ru: string; region: RegionId }> = {
  US: { ru: 'США', region: 'na' },
  CA: { ru: 'Канада', region: 'na' },
  MX: { ru: 'Мексика', region: 'latam' },
  BR: { ru: 'Бразилия', region: 'latam' },
  AR: { ru: 'Аргентина', region: 'latam' },
  CO: { ru: 'Колумбия', region: 'latam' },
  CL: { ru: 'Чили', region: 'latam' },
  UY: { ru: 'Уругвай', region: 'latam' },
  GB: { ru: 'Великобритания', region: 'eu' },
  IE: { ru: 'Ирландия', region: 'eu' },
  FR: { ru: 'Франция', region: 'eu' },
  DE: { ru: 'Германия', region: 'eu' },
  NL: { ru: 'Нидерланды', region: 'eu' },
  BE: { ru: 'Бельгия', region: 'eu' },
  SE: { ru: 'Швеция', region: 'eu' },
  NO: { ru: 'Норвегия', region: 'eu' },
  FI: { ru: 'Финляндия', region: 'eu' },
  DK: { ru: 'Дания', region: 'eu' },
  CH: { ru: 'Швейцария', region: 'eu' },
  AT: { ru: 'Австрия', region: 'eu' },
  ES: { ru: 'Испания', region: 'eu' },
  IT: { ru: 'Италия', region: 'eu' },
  PT: { ru: 'Португалия', region: 'eu' },
  PL: { ru: 'Польша', region: 'eu' },
  CZ: { ru: 'Чехия', region: 'eu' },
  EE: { ru: 'Эстония', region: 'eu' },
  LT: { ru: 'Литва', region: 'eu' },
  LV: { ru: 'Латвия', region: 'eu' },
  RO: { ru: 'Румыния', region: 'eu' },
  UA: { ru: 'Украина', region: 'eu' },
  CY: { ru: 'Кипр', region: 'eu' },
  TR: { ru: 'Турция', region: 'mena' },
  RU: { ru: 'Россия', region: 'cis' },
  KZ: { ru: 'Казахстан', region: 'cis' },
  UZ: { ru: 'Узбекистан', region: 'cis' },
  BY: { ru: 'Беларусь', region: 'cis' },
  IL: { ru: 'Израиль', region: 'mena' },
  AE: { ru: 'ОАЭ', region: 'mena' },
  SA: { ru: 'Саудовская Аравия', region: 'mena' },
  EG: { ru: 'Египет', region: 'af' },
  NG: { ru: 'Нигерия', region: 'af' },
  KE: { ru: 'Кения', region: 'af' },
  ZA: { ru: 'ЮАР', region: 'af' },
  SN: { ru: 'Сенегал', region: 'af' },
  TN: { ru: 'Тунис', region: 'af' },
  IN: { ru: 'Индия', region: 'in' },
  CN: { ru: 'Китай', region: 'ea' },
  HK: { ru: 'Гонконг', region: 'ea' },
  TW: { ru: 'Тайвань', region: 'ea' },
  JP: { ru: 'Япония', region: 'ea' },
  KR: { ru: 'Южная Корея', region: 'ea' },
  SG: { ru: 'Сингапур', region: 'sea' },
  ID: { ru: 'Индонезия', region: 'sea' },
  MY: { ru: 'Малайзия', region: 'sea' },
  TH: { ru: 'Таиланд', region: 'sea' },
  VN: { ru: 'Вьетнам', region: 'sea' },
  PH: { ru: 'Филиппины', region: 'sea' },
  AU: { ru: 'Австралия', region: 'oc' },
  NZ: { ru: 'Новая Зеландия', region: 'oc' },
}

export type Company = {
  id: string
  name: string
  city: string
  country: string
  lat: number
  lng: number
  sector: SectorId
  founded: number
  employees: number
  site: string
}

export type ArcLink = {
  startLat: number
  startLng: number
  endLat: number
  endLng: number
  color: string
}
