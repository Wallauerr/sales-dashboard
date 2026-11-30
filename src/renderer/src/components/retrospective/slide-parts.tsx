import { TrendingDownIcon, TrendingUpIcon } from 'lucide-react'
import { brl0, int, pct } from '@/lib/format'
import { cn } from '@/lib/utils'

export function SlideTitle({
  title,
  subtitle,
}: {
  title: string
  subtitle: string
}) {
  return (
    <div>
      <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  )
}

export function Stat({
  label,
  value,
  accent = false,
}: {
  label: string
  value: string
  accent?: boolean
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/80 p-5">
      <p className="text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={cn(
          'mt-2 text-3xl font-bold tabular-nums sm:text-4xl',
          accent && 'text-primary',
        )}>
        {value}
      </p>
    </div>
  )
}

export function FunnelStep({
  label,
  value,
  accent = false,
}: {
  label: string
  value: number
  accent?: boolean
}) {
  return (
    <div
      className={cn(
        'flex-1 rounded-xl border border-border/60 bg-card/80 p-4 text-center',
        accent && 'border-primary/40 bg-primary/10',
      )}>
      <p className="text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={cn(
          'mt-1 text-2xl font-bold tabular-nums',
          accent && 'text-primary',
        )}>
        {int(value)}
      </p>
    </div>
  )
}

export function RankBars({
  items,
  color = 'var(--chart-1)',
}: {
  items: { label: string; value: number; hint?: string }[]
  color?: string
}) {
  const max = Math.max(...items.map(item => item.value), 1)
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, position) => (
        <div key={item.label} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-medium">
              <span className="mr-2 text-muted-foreground tabular-nums">
                {position + 1}.
              </span>
              {item.label}
            </span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {brl0(item.value)}
              {item.hint ? ` · ${item.hint}` : ''}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="retro-bar h-full rounded-full"
              style={{
                width: `${(item.value / max) * 100}%`,
                backgroundColor: color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export function GrowthBadge({ growth }: { growth: number | null }) {
  if (growth === null) {
    return <span className="text-muted-foreground">Sem base de comparação</span>
  }
  const positive = growth >= 0
  const Icon = positive ? TrendingUpIcon : TrendingDownIcon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium',
        positive
          ? 'bg-chart-2/15 text-chart-2'
          : 'bg-destructive/15 text-destructive',
      )}>
      <Icon className="size-4" />
      {positive ? '+' : '-'}
      {pct(Math.abs(growth))}
    </span>
  )
}

export function EmptySlide({
  title,
  message,
}: {
  title: string
  message: string
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
    </div>
  )
}
