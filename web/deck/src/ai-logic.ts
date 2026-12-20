import type { AiWindow } from './types'

/** The ring beside the 2x2 list only repeats the first row, so several windows take its room unless the tile asked for a ring or gauge. */
export const quotaFigure = (chart: string, count: number): boolean => chart !== 'auto' || count < 2

/** The rows of the 2x2 list that get a "resets in" line, first ones first: a row is about 27px and the line adds 18px. */
export function resetRows(wins: AiWindow[], height: number): AiWindow[] {
  const fit = Math.max(0, Math.floor((height - Math.min(wins.length, 4) * 27) / 18))
  return wins.slice(0, 4).filter((w) => !!w.resetsAt).slice(0, fit)
}

/** "Gemini · 5 hours" -> "Gemini 5h". Only a "<number> <unit>" part is a window length; any other name stays. */
export function compactLabel(w: AiWindow): string {
  const min = w.windowMinutes
  if (!min) return w.label
  // rounded like windowLabel (src/ai/types.ts), which wrote the long name. Unit symbols, not translated words:
  // "Claude/GPT 7 ngày" does not fit a 172px card
  const span = min < 60 ? min + 'm' : min < 2880 ? Math.round(min / 60) + 'h' : Math.round(min / 1440) + 'd'
  return w.label.split(' · ').map((s) => (/^\d+ \S+$/.test(s) ? span : s)).join(' ')
}

/** Height of a quota card's error row: 2 lines of 11px text (line-height 1.25) and its 8px margin. */
export const ERR_ROW_H = 36

/** Height of the roomy meter on a quota card: the big number, the bar and the status line. */
export const METER_H = 68

/**
 * Whether a quota card shows its extras line ("Credits: 12.4 USD") under the chart. It takes 18px; the meter does not
 * shrink, so on a short card (a 2x1 tile on an iPad) the line would be drawn over the meter's status line. Then it is left out.
 */
export function showExtras(count: number, roomy: boolean, meter: boolean, bodyRoom: number): boolean {
  if (!count || !roomy) return false
  return !meter || bodyRoom - 18 >= METER_H
}
