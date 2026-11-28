/**
 * Lecture « au mieux » des horaires saisis en texte libre dans l'administration
 * (ex. « Lundi – samedi » / « 9 h – 21 h »). Si une ligne n'est pas comprise,
 * elle est ignorée ; si aucune ne l'est, rien n'est affiché.
 */
export type HoursRow = { days?: string | null; time?: string | null }
export type OpenState = { open: boolean; label: string }

const PREFIX: Record<string, number> = { dim: 0, lun: 1, mar: 2, mer: 3, jeu: 4, ven: 5, sam: 6 }
const EN_DAY: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

function parseDays(raw: string): number[] {
  const t = norm(raw)
  if (/tous les jours|7\s*j|7\/7/.test(t)) return [0, 1, 2, 3, 4, 5, 6]
  const found = [...t.matchAll(/\b(dim|lun|mar|mer|jeu|ven|sam)[a-z]*/g)].map((m) => PREFIX[m[1]])
  if (!found.length) return []
  const isRange = found.length === 2 && /[–—-]|\bau\b|\ba\b/.test(t)
  if (!isRange) return found
  const [from, to] = [found[0], found[found.length - 1]]
  const out: number[] = []
  for (let d = from; ; d = (d + 1) % 7) {
    out.push(d)
    if (d === to) break
  }
  return out
}

function parseTime(raw: string): [number, number] | null {
  const t = norm(raw)
  if (/ferme/.test(t)) return null
  const m = [...t.matchAll(/(\d{1,2})\s*(?:h|:)\s*(\d{2})?/g)]
  if (m.length < 2) return null
  const at = (x: RegExpMatchArray) => Number(x[1]) * 60 + Number(x[2] ?? 0)
  return [at(m[0]), at(m[1])]
}

const fmt = (min: number) => {
  const h = Math.floor(min / 60) % 24
  const m = min % 60
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`
}

export function openNow(rows: HoursRow[], timeZone: string, now = new Date()): OpenState | null {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = EN_DAY[get('weekday')]
  const minutes = Number(get('hour')) * 60 + Number(get('minute'))
  if (day === undefined || Number.isNaN(minutes)) return null

  const slots = new Map<number, [number, number]>()
  let understood = false
  for (const r of rows) {
    if (!r.days || !r.time) continue
    const days = parseDays(r.days)
    if (!days.length) continue
    understood = true
    const time = parseTime(r.time)
    if (time) for (const d of days) slots.set(d, time)
  }
  if (!understood) return null

  const today = slots.get(day)
  if (today) {
    const [open, closeRaw] = today
    const close = closeRaw <= open ? closeRaw + 1440 : closeRaw
    if (minutes >= open && minutes < close)
      return { open: true, label: `Ouvert · jusqu’à ${fmt(close)}` }
    if (minutes < open) return { open: false, label: `Fermé · ouvre à ${fmt(open)}` }
  }
  // Ouverture de la veille qui déborde après minuit.
  const prev = slots.get((day + 6) % 7)
  if (prev && prev[1] <= prev[0] && minutes < prev[1])
    return { open: true, label: `Ouvert · jusqu’à ${fmt(prev[1])}` }
  for (let i = 1; i <= 7; i++) {
    const next = slots.get((day + i) % 7)
    if (next)
      return {
        open: false,
        label: i === 1 ? `Fermé · ouvre demain à ${fmt(next[0])}` : 'Fermé actuellement',
      }
  }
  return { open: false, label: 'Fermé actuellement' }
}
