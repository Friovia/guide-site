// The directory layer (data/vendors.json — 200 KB) as a lookup. Kept apart from
// src/lib/vendor-profiles.ts on purpose: the profile route's loader reads that module on every
// navigation, and anything imported there is loaded with every page. This module is read only
// by pages that show the directory itself.
import vendorsData from '~/data/vendors.json'

export type DirectorySegment = { id: string; label: string; note: string; companies: { name: string; source: string }[] }

/** Directory-layer segment (label + sibling companies), or undefined for an unknown id. */
export function segmentContext(id: string) {
  const segs = vendorsData.segments as DirectorySegment[]
  return segs.find(s => s.id === id)
}
