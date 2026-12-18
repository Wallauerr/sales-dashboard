import { describe, expect, it } from 'vitest'
import {
  BRAZIL_BOUNDS,
  MAP_STATES,
  mapPoints,
  REGION_FILL,
  unmappedRegionValue,
} from '../../src/renderer/src/lib/brazil-map'
import { canonicalRegion } from '../../src/shared/states.ts'

describe('mapa do Brasil', () => {
  it('mapeia as 27 UFs com limites válidos', () => {
    expect(MAP_STATES).toHaveLength(27)
    expect(new Set(MAP_STATES.map(state => state.uf)).size).toBe(27)
    expect(BRAZIL_BOUNDS.maxX).toBeGreaterThan(BRAZIL_BOUNDS.minX)
    expect(BRAZIL_BOUNDS.maxY).toBeGreaterThan(BRAZIL_BOUNDS.minY)
  })

  it('gera pontos para as UFs da região', () => {
    const points = mapPoints([
      { region: 'Sul', value: 100, share: 0.5 },
      { region: 'Exterior', value: 20, share: 0.1 },
    ])

    expect(points.map(point => point.uf).sort()).toEqual(['PR', 'RS', 'SC'])
    expect(points.every(point => point.value === 100)).toBe(true)
  })

  it('ignora regiões com faturamento zero', () => {
    expect(mapPoints([{ region: 'Sul', value: 0, share: 0 }])).toEqual([])
  })

  it('soma regiões sem cor no mapa', () => {
    expect(
      unmappedRegionValue([
        { region: 'Sul', value: 100, share: 0.5 },
        { region: 'Exterior', value: 20, share: 0.1 },
        { region: 'Não informado', value: 10, share: 0.05 },
      ]),
    ).toBe(30)
  })

  it('dá cor no mapa para todas as UFs', () => {
    const missing = MAP_STATES.filter(
      state => !(canonicalRegion(state.uf, '') in REGION_FILL),
    )
    expect(missing).toEqual([])
  })
})
