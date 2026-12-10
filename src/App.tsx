import { ArrowLeftRight, Briefcase, CandlestickChart, ScrollText, Settings as Gear, Sparkles, Undo2 } from 'lucide-react'
import { useEffect } from 'react'
import * as E from './engine/engine'
import { Features } from './screens/Features'
import { History } from './screens/History'
import { Market } from './screens/Market'
import { Portfolio } from './screens/Portfolio'
import { Settings } from './screens/Settings'
import { Trade } from './screens/Trade'
import { type Tab, useStore } from './store'
import { Btn, cn, fmt } from './ui'

const TABS = [
  { id: 'market', label: 'Market', icon: CandlestickChart },
  { id: 'trade', label: 'Trade', icon: ArrowLeftRight },
  { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
  { id: 'features', label: 'Features', icon: Sparkles },
  { id: 'history', label: 'History', icon: ScrollText },
] as const

const SCREENS: Record<Tab, () => React.JSX.Element> = { market: Market, trade: Trade, portfolio: Portfolio, features: Features, history: History, settings: Settings }

function Summary() {
  const state = useStore((s) => s.save.state)
  const m = E.money(state)
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-1 pb-2 tabular-nums">
      <div className="col-span-2">
        <div className="text-[11px] uppercase tracking-wide text-zinc-500">Net Worth</div>
        <div className={cn('text-2xl font-bold leading-tight', m.netWorth < 0 ? 'text-red-400' : 'text-zinc-50')}>{fmt(m.netWorth)} C</div>
      </div>
      <div className="text-right">
        <div className="text-[11px] uppercase tracking-wide text-zinc-500">{m.netWorth < 0 ? 'Debt if closed' : 'Avail. if closed'}</div>
        <div className={cn('font-semibold', m.netWorth < 0 ? 'text-red-400' : 'text-zinc-300')}>{fmt(Math.abs(m.netWorth))} C</div>
      </div>
      <div>
        <div className="text-[11px] uppercase tracking-wide text-zinc-500">Capital</div>
        <div className="font-semibold text-amber-400">{fmt(m.capital)}</div>
      </div>
      <div>
        <div className="text-[11px] uppercase tracking-wide text-zinc-500">Positions</div>
        <div className="font-semibold">{fmt(m.positions)}</div>
      </div>
      <div className="text-right">
        <div className="text-[11px] uppercase tracking-wide text-zinc-500">Debt</div>
        <div className={cn('font-semibold', m.debt > 0 ? 'text-red-400' : 'text-zinc-500')}>{fmt(m.debt)}</div>
      </div>
    </div>
  )
}

function Toast() {
  const toast = useStore((s) => s.toast)
  const dismiss = useStore((s) => s.dismiss)
  const undo = useStore((s) => s.undo)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(dismiss, toast.error || toast.alert ? 6000 : 3500)
    return () => clearTimeout(t)
  }, [toast, dismiss])
  if (!toast) return null
  return (
    <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-md px-3">
      <div className={cn('flex items-center gap-2 rounded-xl px-3 py-2 text-sm shadow-lg ring-1', toast.error || toast.alert ? 'bg-red-950 text-red-100 ring-red-700' : 'bg-zinc-800 text-zinc-100 ring-zinc-700')}>
        <span className="flex-1">{toast.text}</span>
        {!toast.error && (
          <Btn tone="ghost" className="min-h-9 shrink-0" onClick={() => undo()}>
            Undo
          </Btn>
        )}
      </div>
    </div>
  )
}

export default function App() {
  const tab = useStore((s) => s.tab)
  const go = useStore((s) => s.go)
  const undo = useStore((s) => s.undo)
  const save = useStore((s) => s.save)
  const warning = useStore((s) => s.warning)
  const saveError = useStore((s) => s.saveError)
  const m = E.money(save.state)
  const Screen = SCREENS[tab]
  useEffect(() => window.scrollTo(0, 0), [tab])

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-[calc(5rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/95 px-3 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="flex h-12 items-center gap-2">
          <div className="flex-1 text-sm font-black tracking-[0.2em]">
            <span className="text-amber-400">TERRA</span> <span className="text-zinc-400">EXCHANGE</span>
          </div>
          <span className="text-xs text-zinc-500">
            Sc {save.state.scene} · Ss {save.state.session}
          </span>
          <button type="button" aria-label="Undo last operation" disabled={!save.undo.length} onClick={undo} className="grid size-11 place-items-center rounded-lg text-zinc-300 active:bg-zinc-800 disabled:opacity-30">
            <Undo2 size={20} />
          </button>
          <button type="button" aria-label="Settings" onClick={() => go('settings')} className={cn('grid size-11 place-items-center rounded-lg active:bg-zinc-800', tab === 'settings' ? 'text-amber-400' : 'text-zinc-300')}>
            <Gear size={20} />
          </button>
        </div>
        <Summary />
      </header>

      <div className="space-y-2 px-3 pt-3 empty:hidden">
        {saveError && <div className="rounded-lg bg-red-950 p-3 text-sm text-red-200 ring-1 ring-red-700">{saveError}</div>}
        {warning && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-950 p-3 text-sm text-amber-200 ring-1 ring-amber-700">
            <span className="flex-1">{warning}</span>
            <button type="button" className="font-semibold" onClick={() => useStore.setState({ warning: null })}>
              OK
            </button>
          </div>
        )}
        {save.state.bankrupt ? (
          <div className="flex items-center gap-2 rounded-lg bg-red-950 p-3 text-sm text-red-100 ring-1 ring-red-600">
            <span className="flex-1">
              <b>BANKRUPT.</b> {fmt(save.state.debt)} C of Debt must be covered with Collateral.
            </span>
            {tab !== 'features' && (
              <Btn tone="red" className="shrink-0" onClick={() => go('features')}>
                Collateral
              </Btn>
            )}
          </div>
        ) : (
          m.netWorth < 0 && (
            <div className="rounded-lg bg-red-950/70 p-3 text-sm text-red-200 ring-1 ring-red-800">
              <b>INSOLVENT.</b> Net Worth {fmt(m.netWorth)} C. She can keep trading; at End Scene every position is liquidated.
            </div>
          )
        )}
      </div>

      <main className="space-y-3 p-3">
        <Screen />
      </main>

      <datalist id="creatures">
        {save.state.assets.map((a) => (
          <option key={a.id} value={a.name} />
        ))}
      </datalist>

      <Toast />

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-800 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} onClick={() => go(id)} className={cn('flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium', tab === id ? 'text-amber-400' : 'text-zinc-500')}>
              <Icon size={22} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
