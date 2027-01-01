import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Trash2, X } from 'lucide-react'
import { formatRupiah, formatTanggal } from '../../utils/format'

export default function TransactionList({ transactions, onDelete }) {
  const [filterType, setFilterType] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Otomatis tutup snackbar setelah 5 detik jika tidak dipilih
  useEffect(() => {
    if (!deleteTarget) return
    const timer = setTimeout(() => setDeleteTarget(null), 5000)
    return () => clearTimeout(timer)
  }, [deleteTarget])

  const filtered = transactions.filter((t) =>
    filterType === 'all' ? true : t.type === filterType
  )

  return (
    <div className="neu-card rounded-[28px] p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Riwayat Transaksi
        </h2>

        {/* Filter pill cekung (Neumorphism Inset) */}
        <div className="neu-inset inline-flex rounded-full p-1">
          {[
            { value: 'all', label: 'Semua' },
            { value: 'income', label: 'Masuk' },
            { value: 'expense', label: 'Keluar' },
          ].map((opt) => {
            const isActive = filterType === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setFilterType(opt.value)
                  setDeleteTarget(null)
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'neu-btn-primary text-white'
                    : 'text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="neu-inset rounded-2xl py-8 text-center text-sm text-slate-400 dark:text-slate-500">
          Belum ada transaksi yang ditampilkan.
        </div>
      ) : (
        <ul className="max-h-[420px] space-y-3 overflow-y-auto pr-1 scrollbar-none">
          {filtered.map((t) => {
            const isIncome = t.type === 'income'
            const isSelected = deleteTarget?.id === t.id

            return (
              <li
                key={t.id}
                className={`neu-inset flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 transition ${
                  isSelected ? 'ring-2 ring-rose-500/50' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`neu-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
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
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {t.category}
                      </span>
                      <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">
                        {formatTanggal(t.date)}
                      </span>
                    </div>
                    {t.note && (
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {t.note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span
                    className={`text-sm font-bold ${
                      isIncome
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatRupiah(Number(t.amount))}
                  </span>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(t)}
                    title="Hapus transaksi"
                    className={`neu-badge flex h-8 w-8 items-center justify-center rounded-full transition active:scale-95 ${
                      isSelected
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Snackbar / Toast kecil mengambang di atas bottom bar (tanpa nutup layar) */}
      {deleteTarget && (
        <div
          role="alertdialog"
          aria-label="Konfirmasi hapus transaksi"
          className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-40 mx-auto max-w-sm md:bottom-6"
        >
          <div className="neu-card flex items-center justify-between gap-3 rounded-full border border-rose-200/70 px-4 py-2.5 dark:border-rose-900/60">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                Hapus {deleteTarget.category}?
              </p>
              <p className="text-[11px] text-rose-600 dark:text-rose-400">
                {formatRupiah(Number(deleteTarget.amount))}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                aria-label="Batal hapus"
                className="neu-badge flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition active:scale-95 dark:text-slate-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(deleteTarget.id)
                  setDeleteTarget(null)
                }}
                className="rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm shadow-rose-600/30 transition hover:bg-rose-700 active:scale-95"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 