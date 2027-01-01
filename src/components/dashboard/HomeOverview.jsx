import { useMemo } from 'react'
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Car,
  ShoppingBag,
  Utensils,
  Wallet,
} from 'lucide-react'
import { formatRupiah, formatTanggal, toLocalDateStr } from '../../utils/format'

const QUICK_ACTIONS = [
  { label: 'Makan', type: 'expense', category: 'Makan', icon: Utensils, color: 'text-rose-600 dark:text-rose-400' },
  { label: 'Transport', type: 'expense', category: 'Transport', icon: Car, color: 'text-amber-600 dark:text-amber-400' },
  { label: 'Belanja', type: 'expense', category: 'Belanja', icon: ShoppingBag, color: 'text-blue-600 dark:text-blue-400' },
  { label: 'Uang Saku', type: 'income', category: 'Uang Saku', icon: Wallet, color: 'text-emerald-600 dark:text-emerald-400' },
]

const BAR_COLORS = ['#2563eb', '#f43f5e', '#f59e0b']

export default function HomeOverview({
  transactions,
  onQuickAdd,
  onGoChart,
  onGoHistory,
}) {
  const {
    todayStr,
    todayCount,
    todayIncome,
    todayExpense,
    topExpenses,
    topScopeLabel,
    recent,
  } = useMemo(() => {
    const today = toLocalDateStr()
    const monthPrefix = today.slice(0, 7)

    // Ringkasan khusus hari ini (WIB / waktu lokal)
    let income = 0
    let expense = 0
    let count = 0
    for (const t of transactions) {
      if (String(t.date).slice(0, 10) !== today) continue
      count += 1
      const amt = Number(t.amount)
      if (t.type === 'income') income += amt
      else expense += amt
    }

    // Top 3 pengeluaran bulan ini (fallback ke semua waktu jika bulan ini masih kosong)
    const monthlyExpense = transactions.filter(
      (t) => t.type === 'expense' && String(t.date).slice(0, 7) === monthPrefix
    )
    const useMonthly = monthlyExpense.length > 0
    const source = useMonthly
      ? monthlyExpense
      : transactions.filter((t) => t.type === 'expense')

    const map = {}
    for (const t of source) {
      map[t.category] = (map[t.category] || 0) + Number(t.amount)
    }
    const sorted = Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 3)

    const total = sorted.reduce((s, i) => s + i.value, 0) || 1
    const top = sorted.map((item) => ({
      ...item,
      pct: Math.round((item.value / total) * 100),
    }))

    return {
      todayStr: today,
      todayCount: count,
      todayIncome: income,
      todayExpense: expense,
      topExpenses: top,
      topScopeLabel: useMonthly ? 'Bulan ini' : 'Total',
      recent: transactions.slice(0, 3),
    }
  }, [transactions])

  return (
    <div className="space-y-4">
      {/* 1. Aksi Cepat Kategori */}
      <div className="neu-card rounded-[28px] p-4">
        <h2 className="mb-3 px-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
          Catat Cepat
        </h2>
        <div className="grid grid-cols-4 gap-2">
          {QUICK_ACTIONS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onQuickAdd({ type: item.type, category: item.category })}
                className="neu-inset flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl px-1 py-2.5 text-center transition-transform active:scale-95"
              >
                <Icon className={`h-4 w-4 ${item.color}`} />
                <span className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. Ringkasan Hari Ini (jelas Masuk & Keluar) */}
      <div className="neu-card rounded-[28px] p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Hari Ini
            </h2>
          </div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {formatTanggal(todayStr)}
            {todayCount > 0 ? ` · ${todayCount} transaksi` : ''}
          </span>
        </div>

        {todayCount === 0 ? (
          <p className="neu-inset rounded-2xl py-3.5 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada transaksi hari ini.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <div className="neu-inset rounded-2xl px-3.5 py-2.5">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Uang Masuk
              </p>
              <p className="tabular-nums mt-0.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                +{formatRupiah(todayIncome)}
              </p>
            </div>
            <div className="neu-inset rounded-2xl px-3.5 py-2.5">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Uang Keluar
              </p>
              <p className="tabular-nums mt-0.5 text-sm font-bold text-rose-600 dark:text-rose-400">
                -{formatRupiah(todayExpense)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. Mini Top 3 Pengeluaran */}
      <div className="neu-card rounded-[28px] p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Top Pengeluaran
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {topScopeLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoChart}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Lihat grafik
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {topExpenses.length === 0 ? (
          <p className="neu-inset rounded-2xl py-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada pengeluaran tercatat.
          </p>
        ) : (
          <div className="space-y-3">
            {topExpenses.map((item, idx) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
                    {item.name}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">
                      {formatRupiah(item.value)}
                    </span>
                    <span className="tabular-nums text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      {item.pct}%
                    </span>
                  </div>
                </div>
                <div className="neu-inset h-2 w-full overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.pct}%`,
                      backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Preview 3 Transaksi Terbaru (polos, read-only) */}
      <div className="neu-card rounded-[28px] p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Terbaru
          </h2>
          <button
            type="button"
            onClick={onGoHistory}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Lihat semua
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recent.length === 0 ? (
          <p className="neu-inset rounded-2xl py-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada transaksi.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {recent.map((t) => {
              const isIncome = t.type === 'income'
              return (
                <li
                  key={t.id}
                  className="neu-inset flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`neu-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        isIncome
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {t.category}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {formatTanggal(t.date)}
                        {t.note ? ` · ${t.note}` : ''}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`tabular-nums shrink-0 text-xs font-bold ${
                      isIncome
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatRupiah(Number(t.amount))}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}