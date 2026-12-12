export interface Hotspot { id: string; x: number; y: number; r: number }

/** Nächstgelegener Hotspot, dessen Radius den Punkt (x, y) einschließt; sonst null. */
export function nearestHotspot(hotspots: Hotspot[], x: number, y: number): Hotspot | null {
  let best: Hotspot | null = null
  let bestD = Infinity
  for (const h of hotspots) {
    const d = Math.hypot(h.x - x, h.y - y)
    if (d <= h.r && d < bestD) { best = h; bestD = d }
  }
  return best
}
