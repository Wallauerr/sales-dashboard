import {
  Scatter,
  ScatterChart,
  useXAxisScale,
  useYAxisScale,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'

import { type ChartConfig, ChartContainer } from '@/components/ui/chart'
import {
  BRAZIL_BOUNDS,
  MAP_STATES,
  mapPoints,
  REGION_FILL,
  type RegionValue,
  unmappedRegionValue,
} from '@/lib/brazil-map'
import { brlCompact } from '@/lib/format'
import { cn } from '@/lib/utils'
import { canonicalRegion } from '../../../../shared/states'

interface BrazilMapProps {
  rows: RegionValue[]
  className?: string
}

const config = {
  value: { label: 'Faturamento', color: 'var(--primary)' },
} satisfies ChartConfig

function regionOfUf(uf: string): string {
  return canonicalRegion(uf, '')
}

export function BrazilMap({ rows, className }: BrazilMapProps) {
  const data = mapPoints(rows)
  const unmapped = unmappedRegionValue(rows)

  return (
    <div
      className={cn(
        'flex h-full flex-col items-center justify-center gap-1',
        className,
      )}>
      <div className="relative aspect-square w-full max-h-full">
        <ChartContainer config={config} className="aspect-auto h-full w-full">
          <ScatterChart margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <XAxis
              type="number"
              dataKey="x"
              domain={[BRAZIL_BOUNDS.minX, BRAZIL_BOUNDS.maxX]}
              height={0}
              hide
            />
            <YAxis
              type="number"
              dataKey="y"
              domain={[BRAZIL_BOUNDS.minY, BRAZIL_BOUNDS.maxY]}
              width={0}
              hide
            />
            <ZAxis type="number" dataKey="value" range={[36, 480]} />
            <MapBackground />
            <Scatter
              data={data}
              fill="transparent"
              fillOpacity={0}
              stroke="transparent"
              strokeWidth={0}
              isAnimationActive={false}
            />
          </ScatterChart>
        </ChartContainer>
      </div>

      {unmapped > 0 ? (
        <p className="text-center text-[11px] leading-tight text-muted-foreground">
          Fora do mapa: {brlCompact(unmapped)}
        </p>
      ) : null}
    </div>
  )
}

function ringPath(
  ring: number[][],
  xScale: (value: number) => number | undefined,
  yScale: (value: number) => number | undefined,
): string {
  const commands = ring.flatMap((point, index) => {
    const x = xScale(point[0])
    const y = yScale(point[1])
    if (x === undefined || y === undefined) return []
    return [`${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`]
  })
  return commands.length ? `${commands.join(' ')}Z` : ''
}

function MapBackground() {
  const xScale = useXAxisScale()
  const yScale = useYAxisScale()
  if (!xScale || !yScale) return null

  return (
    <g pointerEvents="none">
      {MAP_STATES.map(state => {
        const region = regionOfUf(state.uf)
        const fill = REGION_FILL[region] ?? 'var(--secondary)'
        return (
          <path
            key={state.uf}
            d={state.polygons
              .map(polygon =>
                polygon.map(ring => ringPath(ring, xScale, yScale)).join(' '),
              )
              .join(' ')}
            fill={fill}
            fillRule="evenodd"
            stroke="var(--muted-foreground)"
            strokeOpacity={0.4}
            strokeWidth={1}
          />
        )
      })}
    </g>
  )
}
