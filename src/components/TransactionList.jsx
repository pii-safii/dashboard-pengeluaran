import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { formatRupiah, formatTanggal } from '../utils/format'

export default function TransactionList({ transactions, onDelete }) {
  const [filterType, setFilterType] = useState('all')

  const filtered = transactions.filter((t) =>
    filterType === 'all' ? true : t.type === filterType
  )

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">
          Riwayat Transaksi
        </h2>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
        >
          <option value="all">Semua</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">
          Belum ada transaksi yang ditampilkan.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {filtered.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                    {t.category}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatTanggal(t.date)}
                  </span>
                </div>
                {t.note && (
                  <p className="mt-1 truncate text-sm text-slate-600">
                    {t.note}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`text-sm font-semibold ${
                    t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {t.type === 'income' ? '+' : '-'}
                  {formatRupiah(Number(t.amount))}
                </span>

                <button
                  type="button"
                  onClick={() => onDelete(t.id)}
                  title="Hapus transaksi"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}