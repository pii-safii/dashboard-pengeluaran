import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react'
import { formatRupiah } from '../../utils/format'

export default function SummaryCards({ transactions }) {
  let totalIncome = 0
  let totalExpense = 0
  let incomeCount = 0
  let expenseCount = 0

  for (const t of transactions) {
    const amt = Number(t.amount)
    if (t.type === 'income') {
      totalIncome += amt
      incomeCount += 1
    } else {
      totalExpense += amt
      expenseCount += 1
    }
  }

  const balance = totalIncome - totalExpense
  const totalFlow = totalIncome + totalExpense
  const incomePct = totalFlow > 0 ? Math.round((totalIncome / totalFlow) * 100) : 0

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
      {/* Kartu Hero: Sisa Saldo (selaras gradasi biru SplashScreen) */}
      <div className="neu-btn-primary relative col-span-2 overflow-hidden rounded-[28px] p-5 text-white md:col-span-1 sm:p-6">
        <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-yellow-400/20 blur-xl" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-yellow-400" />
            <span className="text-xs font-medium tracking-wide text-blue-100">
              Sisa Saldo
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
            <Wallet className="h-4 w-4 text-white" />
          </div>
        </div>

        <p
          className={`tabular-nums relative z-10 mt-3 text-2xl font-bold tracking-tight sm:text-3xl ${
            balance < 0 ? 'text-yellow-300' : 'text-white'
          }`}
        >
          {formatRupiah(balance)}
        </p>

        {/* Bar rasio arus kas */}
        <div className="relative z-10 mt-4">
          <div className="flex items-center justify-between text-[11px] text-blue-100/95">
            <span>Arus Masuk</span>
            <span className="tabular-nums font-semibold text-yellow-300">
              {incomePct}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-yellow-400 transition-all duration-500"
              style={{ width: `${incomePct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Kartu Pemasukan (Neumorphism) */}
      <div className="neu-card flex min-w-0 flex-col justify-between rounded-[26px] p-3.5 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
            Pemasukan
          </span>
          <div className="neu-inset flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-emerald-600 sm:h-9 sm:w-9 dark:text-emerald-400">
            <ArrowDownLeft className="h-4 w-4" />
          </div>
        </div>
        <p className="tabular-nums mt-3.5 break-words text-[15px] font-bold leading-tight tracking-tight text-emerald-600 sm:mt-4 sm:text-xl lg:text-2xl dark:text-emerald-400">
          {formatRupiah(totalIncome)}
        </p>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          {incomeCount} transaksi
        </p>
      </div>

      {/* Kartu Pengeluaran (Neumorphism) */}
      <div className="neu-card flex min-w-0 flex-col justify-between rounded-[26px] p-3.5 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
            Pengeluaran
          </span>
          <div className="neu-inset flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-rose-600 sm:h-9 sm:w-9 dark:text-rose-400">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>
        <p className="tabular-nums mt-3.5 break-words text-[15px] font-bold leading-tight tracking-tight text-rose-600 sm:mt-4 sm:text-xl lg:text-2xl dark:text-rose-400">
          {formatRupiah(totalExpense)}
        </p>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          {expenseCount} transaksi
        </p>
      </div>
    </div>
  )
}