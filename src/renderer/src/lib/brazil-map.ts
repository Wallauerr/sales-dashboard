export type RegionValue = { region: string; value: number; share: number }
type StateBubble = {
  x: number
  y: number
  uf: string
  value: number
}

import mapData from '@/assets/brazil-ufs.json'
import { canonicalRegion } from '../../../shared/states'

export const BRAZIL_BOUNDS = mapData.brazilBounds as {
  minX: number
  minY: number
  maxX: number
  maxY: number
}
export const MAP_STATES = mapData.states as Array<{
  uf: string
  centroid: { x: number; y: number }
  polygons: number[][][][]
}>

const STATE_CENTROIDS = Object.fromEntries(
  MAP_STATES.map(state => [state.uf, state.centroid]),
)

export function mapPoints(rows: RegionValue[]): StateBubble[] {
  return rows.flatMap(row =>
    MAP_STATES.filter(state => canonicalRegion(state.uf, '') === row.region)
      .filter(() => row.value > 0)
      .flatMap(state => {
        const centroid = STATE_CENTROIDS[state.uf]
        if (!centroid) return []
        return [
          {
            uf: state.uf,
            value: row.value,
            x: centroid.x,
            y: centroid.y,
          },
        ]
      }),
  )
}

export const REGION_FILL: Record<string, string> = {
  Norte: 'var(--chart-1)',
  Nordeste: 'var(--chart-2)',
  'Centro-Oeste': 'var(--chart-3)',
  Sudeste: 'var(--chart-4)',
  Sul: 'var(--chart-5)',
}

export function unmappedRegionValue(rows: RegionValue[]): number {
  return rows.reduce(
    (total, row) => (REGION_FILL[row.region] ? total : total + row.value),
    0,
  )
}
