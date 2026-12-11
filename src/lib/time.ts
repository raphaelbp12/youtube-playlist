/** Times are stored in seconds, rounded to hundredths. */
export function roundToHundredths(seconds: number): number {
  return Math.round(seconds * 100) / 100
}

/** Rounds down to hundredths; the epsilon absorbs float error on exact hundredths (1.15*100 = 114.99999999999999). */
export function floorToHundredths(seconds: number): number {
  return Math.floor(seconds * 100 + 1e-9) / 100
}

/**
 * Formats seconds as `m:ss.ss` (or `h:mm:ss.ss` for an hour or more).
 */
export function formatTime(seconds: number): string {
  const hundredths = Math.round(Math.max(0, seconds) * 100)
  const h = Math.floor(hundredths / 360000)
  const m = Math.floor((hundredths % 360000) / 6000)
  const s = (hundredths % 6000) / 100
  const ss = s.toFixed(2).padStart(5, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

/**
 * Parses `90`, `90.5`, `1:30`, `1:30.5` or `1:02:03.45` into seconds.
 * Returns `null` when the text is not a valid time.
 */
export function parseTime(text: string): number | null {
  const parts = text.trim().split(':')
  if (parts.length > 3) return null

  const secondsPart = parts.pop()!
  if (!/^\d+(\.\d+)?$/.test(secondsPart)) return null
  if (!parts.every((p) => /^\d+$/.test(p))) return null

  const seconds = Number(secondsPart)
  // Seconds and minutes below a larger unit must be < 60.
  if (parts.length > 0 && seconds >= 60) return null
  if (parts.length === 2 && Number(parts[1]) >= 60) return null

  const [minutes = 0, hours = 0] = parts.map(Number).reverse()
  return roundToHundredths(hours * 3600 + minutes * 60 + seconds)
}
