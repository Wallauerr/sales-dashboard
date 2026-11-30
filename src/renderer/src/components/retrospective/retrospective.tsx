import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PresentationIcon,
  XIcon,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/lib/errors'
import { buildRetrospective } from '@/lib/retrospective'
import { cn } from '@/lib/utils'
import type { KpiSnapshot } from '../../../../shared/types'
import { renderSlide, SLIDE_COUNT, SLIDES } from './slides'

interface Props {
  open: boolean
  year: number
  onClose: () => void
}

export function Retrospective({ open, year, onClose }: Props) {
  const [snap, setSnap] = useState<KpiSnapshot | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!open) return
    setIndex(0)
    setSnap(null)
    setError(null)
    setLoading(true)
    let cancelled = false
    void window.api
      .getSnapshot(year)
      .then(result => {
        if (!cancelled) setSnap(result)
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(errorMessage(e))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, year])

  const data = useMemo(() => (snap ? buildRetrospective(snap) : null), [snap])

  const go = useCallback((delta: number) => {
    setIndex(current => Math.min(Math.max(current + delta, 0), SLIDE_COUNT - 1))
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (
        ['ArrowRight', 'ArrowDown', ' ', 'Enter', 'PageDown'].includes(
          event.key,
        )
      ) {
        event.preventDefault()
        go(1)
        return
      }
      if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) {
        event.preventDefault()
        go(-1)
        return
      }
      if (event.key === 'Home') {
        event.preventDefault()
        setIndex(0)
        return
      }
      if (event.key === 'End') {
        event.preventDefault()
        setIndex(SLIDE_COUNT - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, go, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-background text-foreground"
      role="dialog"
      aria-modal="true"
      aria-label={`Retrospectiva ${year}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_62%)]" />

      <header className="relative flex items-center justify-between gap-3 px-6 py-4">
        <p className="flex items-center gap-2 text-xs tracking-[0.25em] text-muted-foreground uppercase">
          <PresentationIcon className="size-4 text-primary" />
          Retrospectiva {year}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground tabular-nums">
            {index + 1} / {SLIDE_COUNT}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Sair da apresentação"
            onClick={onClose}>
            <XIcon />
          </Button>
        </div>
      </header>

      <main
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-6 pb-2 [scrollbar-gutter:stable_both-edges]"
        aria-live="polite">
        {loading ? (
          <p className="text-sm text-muted-foreground">Carregando…</p>
        ) : error ? (
          <p className="text-sm text-destructive">Erro: {error}</p>
        ) : data ? (
          <div key={index} className="retro-slide w-full max-w-6xl">
            {renderSlide(index, data)}
          </div>
        ) : null}
      </main>

      <footer className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-4">
        <div className="min-w-0">
          <p className="hidden text-xs text-muted-foreground sm:block">
            ← → ou espaço para navegar · Esc para sair
          </p>
        </div>
        <div className="flex items-center justify-center gap-1.5">
          {SLIDES.map((id, dot) => (
            <button
              key={id}
              type="button"
              aria-label={`Ir para o slide ${dot + 1}`}
              onClick={() => setIndex(dot)}
              className={cn(
                'h-1.5 rounded-full transition-all',
                dot === index
                  ? 'w-6 bg-primary'
                  : 'w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/60',
              )}
            />
          ))}
        </div>
        <div className="flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Slide anterior"
            disabled={index === 0}
            onClick={() => go(-1)}>
            <ChevronLeftIcon />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Próximo slide"
            disabled={index === SLIDE_COUNT - 1}
            onClick={() => go(1)}>
            <ChevronRightIcon />
          </Button>
        </div>
      </footer>
    </div>
  )
}
