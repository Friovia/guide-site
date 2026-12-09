// Numbers and formula rows the home page and its es/ar landings show. Computed here, never
// typed into a page or a dictionary: the home page carried "97 companies · 16 segments" and
// "4 tools" for weeks after the directory reached 355 companies and the configurator launched.
// The company and segment counts come from data/counts.json, written at build time from the
// directory: importing the directory itself (200 KB) put it in the script of every page.
import counts from '~/data/counts.json'
import nav from '~/data/nav.json'

// The formula pages the home page lists: one formula per page, each with a live calculator.
// `formula` is the part shown in the formula face; `note` the worked number after it.
export const FORMULAS: { path: string; title: string; formula: string; note: string }[] = [
  { path: '/coolant-flow-rate', title: 'Coolant flow rate', formula: 'L/min = kW × 60 / (4.186 × ΔT)', note: '50 kW at ΔT 8 °C → 89.6 L/min' },
  { path: '/heat-capture-split', title: 'Heat capture split', formula: 'P_liq = capture × P_IT', note: '60-80% leaves through liquid; the rest still heats the room' },
  { path: '/tdp-to-rack-kw', title: 'TDP → rack kW', formula: 'P_rack ≈ nodes × (Σ GPU + Σ CPU) × 1.2', note: 'chip power to a rack budget' },
  { path: '/room-ac-load', title: 'Room AC load', formula: 'P_AC ≈ 1.1 × P_IT', note: '30 kW rack → 33 kW ≈ 9.4 tons of room cooling' },
  { path: '/kw-to-tons', title: 'kW ↔ refrigeration tons', formula: '1 ton = 3.517 kW = 12,000 BTU/h', note: 'cooling units ≠ electrical draw' },
  { path: '/approach-temperature', title: 'Approach temperature', formula: 'capacity ≈ rated × approach / 20 K', note: 'why 35 °C halves a 50 kW cabinet' },
  { path: '/pressure-drop', title: 'Pressure drop', formula: 'ΔP = f × (L/D) × ρv²/2', note: '90 L/min in 25 mm hose loses ≈20 kPa over 3 m' },
  { path: '/floor-loading', title: 'Floor loading', formula: 'kN/m² = kg × 9.81 ÷ m²', note: "a full rack prints ~5× an office floor's rating" },
  { path: '/pue-math', title: 'PUE math', formula: 'PUE = total ÷ IT energy', note: '1.05-1.2 liquid vs 1.4-1.6 air, and what the number hides' },
  { path: '/ashrae-w-classes', title: 'ASHRAE W-classes', formula: 'W17 · W27 · W32 · W40 · W45', note: 'the number ≈ max facility water supply °C' },
  { path: '/wet-bulb-free-cooling', title: 'Wet-bulb & free cooling', formula: 'free cooling ⇔ wb + 6 K ≤ coolant °C', note: "why the tropics can't economize" },
]

// A company active in several segments has a row in each table, so count names, not rows.
const playgroundItems = nav.sections.find(s => s.id === 'playground')?.items ?? []

export const homeCounts = {
  companies: (counts as { companies: number }).companies,
  segments: (counts as { segments: number }).segments,
  formulas: FORMULAS.length,
  // Tool pages under /playground, plus the coolant-loop simulator that is not a page of its own.
  tools: playgroundItems.filter(i => i.path !== '/playground').length + 1,
}

/** Fill `{companies}`-style placeholders in a dictionary string from the counts, plus anything
 *  the caller supplies (`{footer}` takes the locale's own disclosure line). */
export function fillCounts(tpl: string, extra: Record<string, string | number> = {}): string {
  const values: Record<string, string | number> = { ...homeCounts, ...extra }
  return tpl.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`))
}
