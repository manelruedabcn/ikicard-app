// ============================================================
// IKICARD — Reglas del modo Viaje (20 días)
// ============================================================

export type Slot = 'morning' | 'midday' | 'night'
export type Phase = 'despertar' | 'descender' | 'atravesar' | 'retornar'

export const SLOTS: Slot[] = ['morning', 'midday', 'night']

// Hora local (0-23) a partir de la cual se desbloquea cada slot
export const SLOT_HOURS: Record<Slot, number> = {
  morning: 6,
  midday: 13,
  night: 20,
}

// Rango de días de cada fase
export const PHASE_DAYS: Record<Phase, [number, number]> = {
  despertar: [1, 5],
  descender: [6, 10],
  atravesar: [11, 15],
  retornar: [16, 20],
}

export const PHASE_ORDER: Phase[] = ['despertar', 'descender', 'atravesar', 'retornar']

// Umbrales: al entrar a estos días, primero se cruza el umbral de la fase previa
export const UMBRAL_ENTRY_DAYS: Record<number, Phase> = {
  6: 'despertar',
  11: 'descender',
  16: 'atravesar',
}

export function phaseForDay(day: number): Phase {
  if (day <= 5) return 'despertar'
  if (day <= 10) return 'descender'
  if (day <= 15) return 'atravesar'
  return 'retornar'
}

const range = (prefix: string, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${prefix}${(from + i).toString().padStart(2, '0')}`)

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export interface Assignment {
  day: number
  slot: Slot
  card_code: string
}

// Genera las 60 cartas del viaje (3/día × 20 días), sin repetir dentro de cada fase.
// Retornar (días 16-20): 15 cartas R, una por slot, sin comodines.
export function buildAssignment(): Assignment[] {
  const result: Assignment[] = []

  const fill = (fromDay: number, toDay: number, cards: string[]) => {
    const deck = shuffle(cards)
    let idx = 0
    for (let day = fromDay; day <= toDay; day++) {
      for (const slot of SLOTS) {
        result.push({ day, slot, card_code: deck[idx++] })
      }
    }
  }

  fill(1, 5, range('D', 1, 15))
  fill(6, 10, range('E', 1, 15))
  fill(11, 15, range('A', 1, 15))
  fill(16, 20, range('R', 1, 15))

  return result
}

// Días reales transcurridos desde started_at + 1, sin tope: 21 o más = el viaje
// ya pasó de su último día.
export function elapsedDay(startedAt: string, now: Date = new Date()): number {
  const start = new Date(startedAt)
  const startMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate())
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((nowMidnight.getTime() - startMidnight.getTime()) / 86400000) + 1
}

// current_day = día del viaje que se muestra (1-20)
export function computeCurrentDay(startedAt: string): number {
  return Math.min(20, Math.max(1, elapsedDay(startedAt)))
}

// ¿Toca recordatorio por día? Del 2 al 20: el día 1 ya recibe la bienvenida y,
// pasado el 20, no se insiste aunque el viaje siga abierto.
export function isReminderDay(day: number): boolean {
  return day >= 2 && day <= 20
}

// ¿Es buena hora local? GitHub Actions se salta horas, así que cualquier
// ejecución entre las 8:00 y las 21:59 recupera el recordatorio del día.
export function isReminderHour(hour: number): boolean {
  return hour >= 8 && hour < 22
}

// ¿Está desbloqueado este slot en el día actual? (por hora local)
export function isSlotUnlocked(slot: Slot, isCurrentDay: boolean): boolean {
  if (!isCurrentDay) return true // días pasados: todo desbloqueado
  return new Date().getHours() >= SLOT_HOURS[slot]
}
