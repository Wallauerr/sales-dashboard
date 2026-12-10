export type StateValue = { state: string; value: number; share: number }
export type RegionValue = { region: string; value: number; share: number }
export type StateBubble = {
  x: number
  y: number
  z: number
  uf: string
  value: number
  share: number
}

import mapData from '@/assets/brazil-ufs.json'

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

import { canonicalState } from '../../../shared/states'

export function stateBubbles(rows: StateValue[]): StateBubble[] {
  return rows.flatMap(row => {
    const uf = canonicalState(row.state)
    const centroid = STATE_CENTROIDS[uf]
    if (!centroid || row.value <= 0) return []
    return [
      {
        uf,
        value: row.value,
        share: row.share,
        x: centroid.x,
        y: centroid.y,
        z: row.value,
      },
    ]
  })
}

export function unmappedStateValue(rows: StateValue[]): number {
  return rows.reduce(
    (total, row) => (STATE_CENTROIDS[row.state] ? total : total + row.value),
    0,
  )
}

export const REGION_FILL: Record<string, string> = {
  Norte: 'var(--chart-1)',
  Nordeste: 'var(--chart-2)',
  'Centro-Oeste': 'var(--chart-3)',
  Sudeste: 'var(--chart-4)',
  Sul: 'var(--chart-5)',
}
