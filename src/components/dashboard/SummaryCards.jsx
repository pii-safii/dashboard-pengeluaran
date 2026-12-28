import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react'
import { formatRupiah } from '../../utils/format'

export default function SummaryCards({ transactions }) {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const balance = totalIncome - totalExpense

  const cards = [
    {
      label: 'Sisa Saldo',
      value: balance,
      icon: Wallet,
      color: balance >= 0 ? 'text-slate-900' : 'text-rose-600',
      iconBg: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Total Pemasukan',
      value: totalIncome,
      icon: ArrowDownLeft,
      color: 'text-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Pengeluaran',
      value: totalExpense,
      icon: ArrowUpRight,
      color: 'text-rose-600',
      iconBg: 'bg-rose-50 text-rose-600',
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                {card.label}
              </span>
              <div className={`rounded-xl p-2 ${card.iconBg}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className={`mt-3 text-2xl font-bold tracking-tight ${card.color}`}>
              {formatRupiah(card.value)}
            </p>
          </div>
        )
      })}
    </div>
  )
}