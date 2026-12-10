import {
  Scatter,
  ScatterChart,
  useXAxisScale,
  useYAxisScale,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
} from '@/components/ui/chart'
import {
  BRAZIL_BOUNDS,
  MAP_STATES,
  REGION_FILL,
  type RegionValue,
  type StateValue,
  stateBubbles,
  unmappedStateValue,
} from '@/lib/brazil-map'
import { brl0, brlCompact, pct } from '@/lib/format'
import { cn } from '@/lib/utils'
import { canonicalRegion } from '../../../../shared/states'

interface BrazilMapProps {
  rows: StateValue[] | RegionValue[]
  valueFormat?: (value: number) => string
  className?: string
  mode?: 'state' | 'region'
}

const config = {
  value: { label: 'Faturamento', color: 'var(--primary)' },
} satisfies ChartConfig

function regionOfUf(uf: string): string {
  return canonicalRegion(uf, '')
}

export function BrazilMap({
  rows,
  valueFormat = brl0,
  className,
  mode = 'state',
}: BrazilMapProps) {
  const isRegion = mode === 'region'
  const data = isRegion
    ? stateBubbles(
        (rows as RegionValue[]).flatMap(r => {
          const ufs = MAP_STATES.filter(s => regionOfUf(s.uf) === r.region).map(
            s => s.uf,
          )
          return ufs.map(uf => ({ state: uf, value: r.value, share: r.share }))
        }),
      )
    : stateBubbles(rows as StateValue[])
  const unmapped = isRegion ? 0 : unmappedStateValue(rows as StateValue[])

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
            <MapBackground mode={mode} />
            {isRegion ? null : (
              <ChartTooltip
                cursor={false}
                content={<MapTooltip valueFormat={valueFormat} />}
              />
            )}
            <Scatter
              data={data}
              fill={isRegion ? 'transparent' : 'var(--primary)'}
              fillOpacity={isRegion ? 0 : 0.5}
              stroke={isRegion ? 'transparent' : 'var(--primary)'}
              strokeWidth={isRegion ? 0 : 1}
              isAnimationActive={false}
            />
          </ScatterChart>
        </ChartContainer>
      </div>

      {!isRegion && unmapped > 0 ? (
        <p className="text-center text-[11px] leading-tight text-muted-foreground">
          Fora do mapa (sem UF/Exterior): {brlCompact(unmapped)}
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

function MapBackground({ mode }: { mode: 'state' | 'region' }) {
  const xScale = useXAxisScale()
  const yScale = useYAxisScale()
  if (!xScale || !yScale) return null

  return (
    <g pointerEvents="none">
      {MAP_STATES.map(state => {
        const region = regionOfUf(state.uf)
        const fill =
          mode === 'region'
            ? (REGION_FILL[region] ?? 'var(--secondary)')
            : 'var(--secondary)'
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

function MapTooltip({
  active,
  payload,
  valueFormat,
}: {
  active?: boolean
  payload?: { payload?: { uf: string; value: number; share: number } }[]
  valueFormat: (value: number) => string
}) {
  const item = payload?.[0]?.payload
  if (!active || !item) return null
  return (
    <div className="grid gap-1 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">{item.uf}</span>
        <span className="text-muted-foreground">{pct(item.share)}</span>
      </div>
      <span className="font-mono font-medium tabular-nums">
        {valueFormat(item.value)}
      </span>
    </div>
  )
}
