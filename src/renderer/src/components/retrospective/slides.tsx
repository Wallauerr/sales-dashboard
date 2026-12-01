import { ChevronRightIcon, TrophyIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { brl0, int, pct } from '@/lib/format'
import type { Retrospective as RetrospectiveData } from '@/lib/retrospective'
import {
  EmptySlide,
  FunnelStep,
  GrowthBadge,
  RankBars,
  SlideTitle,
  Stat,
} from './slide-parts'

export const SLIDES = [
  'capa',
  'resultado',
  'melhor-mes',
  'vendedores',
  'regioes',
  'operacao',
  'encerramento',
] as const

export const SLIDE_COUNT = SLIDES.length

export function renderSlide(index: number, data: RetrospectiveData): ReactNode {
  switch (index) {
    case 0:
      return <CoverSlide data={data} />
    case 1:
      return <ResultSlide data={data} />
    case 2:
      return <BestMonthSlide data={data} />
    case 3:
      return <SellersSlide data={data} />
    case 4:
      return <RegionsSlide data={data} />
    case 5:
      return <OperationSlide data={data} />
    default:
      return <ClosingSlide data={data} />
  }
}

function CoverSlide({ data }: { data: RetrospectiveData }) {
  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-xs tracking-[0.4em] text-primary uppercase">
        Sulmag Dashboard
      </p>
      <h1 className="mt-3 text-5xl font-bold sm:text-7xl">
        Retrospectiva {data.year}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">Um ano em números</p>
      <p className="mt-10 text-6xl font-bold text-primary tabular-nums sm:text-8xl">
        {brl0(data.total)}
      </p>
      <p className="mt-2 text-sm tracking-[0.2em] text-muted-foreground uppercase">
        de faturamento
      </p>
    </div>
  )
}

function ResultSlide({ data }: { data: RetrospectiveData }) {
  const goal = data.goalPct === null ? 0 : data.goalPct
  return (
    <div className="flex flex-col gap-8">
      <SlideTitle
        title="O resultado do ano"
        subtitle={`${data.year} em comparação com ${data.year - 1}`}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Faturamento" value={brl0(data.total)} accent />
        <Stat label="Meta anual" value={brl0(data.goal)} />
        <Stat
          label="% da meta"
          value={data.goalPct === null ? '—' : pct(data.goalPct)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-muted-foreground">Realizado ÷ meta</span>
          <span className="font-medium tabular-nums">
            {data.goalPct === null ? '—' : pct(data.goalPct)}
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-muted">
          <div
            className="retro-bar h-full rounded-full bg-primary"
            style={{ width: `${Math.min(goal * 100, 100)}%` }}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <GrowthBadge growth={data.growth} />
        <span className="text-muted-foreground">
          {data.year - 1}: {brl0(data.previousYear)}
        </span>
      </div>
    </div>
  )
}

function BestMonthSlide({ data }: { data: RetrospectiveData }) {
  if (!data.bestMonth) {
    return <EmptySlide title="O melhor mês" message="Sem faturamento no ano." />
  }
  return (
    <div className="flex flex-col gap-8">
      <SlideTitle title="O melhor mês" subtitle="Quando o caixa fez barulho" />
      <div className="flex flex-col items-center text-center">
        <p className="text-6xl font-bold text-primary sm:text-7xl">
          {data.bestMonth.label}
        </p>
        <p className="mt-2 text-3xl font-semibold tabular-nums">
          {brl0(data.bestMonth.value)}
        </p>
      </div>
      <RankBars items={data.topMonths} />
    </div>
  )
}

function SellersSlide({ data }: { data: RetrospectiveData }) {
  if (data.topSellers.length === 0) {
    return (
      <EmptySlide title="Quem mais vendeu" message="Sem vendedores no ano." />
    )
  }
  return (
    <div className="flex flex-col gap-8">
      <SlideTitle title="Quem mais vendeu" subtitle="Top 3 do ano" />
      <RankBars
        items={data.topSellers.map(seller => ({
          label: seller.label,
          value: seller.value,
          hint: pct(seller.share),
        }))}
        color="var(--chart-3)"
      />
    </div>
  )
}

function RegionsSlide({ data }: { data: RetrospectiveData }) {
  return (
    <div className="flex flex-col gap-8">
      <SlideTitle
        title="Onde vendemos"
        subtitle="Regiões e estados de destaque"
      />
      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <h3 className="mb-3 text-sm tracking-[0.2em] text-muted-foreground uppercase">
            Regiões
          </h3>
          {data.topRegions.length > 0 ? (
            <RankBars
              items={data.topRegions.map(region => ({
                label: region.label,
                value: region.value,
                hint: pct(region.share),
              }))}
              color="var(--chart-2)"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Sem localização informada.
            </p>
          )}
        </div>
        <div>
          <h3 className="mb-3 text-sm tracking-[0.2em] text-muted-foreground uppercase">
            Estados
          </h3>
          {data.topStates.length > 0 ? (
            <RankBars
              items={data.topStates.map(state => ({
                label: state.label,
                value: state.value,
                hint: pct(state.share),
              }))}
              color="var(--chart-4)"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Sem localização informada.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function OperationSlide({ data }: { data: RetrospectiveData }) {
  return (
    <div className="flex flex-col gap-8">
      <SlideTitle title="Como foi o ano" subtitle="Volume, ticket e funil" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Pedidos" value={int(data.quantity)} />
        <Stat label="Ticket médio" value={brl0(data.averageTicket)} />
        <Stat label="Pedidos faturados" value={int(data.funnel.invoiced)} />
      </div>
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        <FunnelStep label="Orçamentos" value={data.funnel.quotes} />
        <ChevronRightIcon className="mx-auto hidden size-5 shrink-0 text-muted-foreground sm:block" />
        <FunnelStep label="Pedidos" value={data.funnel.orders} />
        <ChevronRightIcon className="mx-auto hidden size-5 shrink-0 text-muted-foreground sm:block" />
        <FunnelStep label="Faturados" value={data.funnel.invoiced} accent />
      </div>
      {data.funnel.cancelled > 0 ? (
        <p className="text-xs text-muted-foreground">
          {int(data.funnel.cancelled)} pedido(s) cancelado(s) no ano.
        </p>
      ) : null}
    </div>
  )
}

function ClosingSlide({ data }: { data: RetrospectiveData }) {
  const goal =
    data.goalPct === null ? 'meta não definida' : `${pct(data.goalPct)} da meta`
  return (
    <div className="flex flex-col items-center text-center">
      <TrophyIcon className="size-12 text-primary" />
      <h1 className="mt-4 text-4xl font-bold sm:text-6xl">
        Vamos repetir em {data.year + 1}?
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        Um ano de {brl0(data.total)} em faturamento, {int(data.quantity)}{' '}
        pedidos e {goal}.
      </p>
      <p className="mt-10 text-3xl font-semibold text-primary">Obrigado!</p>
    </div>
  )
}
