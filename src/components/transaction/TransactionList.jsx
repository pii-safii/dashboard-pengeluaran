import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { formatRupiah, formatTanggal } from '../../utils/format'

export default function TransactionList({ transactions, onDelete }) {
  const [filterType, setFilterType] = useState('all')
  // 1. Pindah ke atas sejajar dengan state lain
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = transactions.filter((t) =>
    filterType === 'all' ? true : t.type === filterType
  )

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Riwayat Transaksi
        </h2>


        <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {[
            { value: 'all', label: 'Semua', active: 'text-slate-900 dark:text-slate-100' },
            { value: 'income', label: 'Pemasukan', active: 'text-emerald-600 dark:text-emerald-400' },
            { value: 'expense', label: 'Pengeluaran', active: 'text-rose-600 dark:text-rose-400' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilterType(opt.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                filterType === opt.value
                  ? `bg-white shadow-sm dark:bg-slate-900 ${opt.active}`
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-500">
          Belum ada transaksi yang ditampilkan.
        </p>
      ) : (
        <ul className="max-h-[400px] divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto pr-2 scrollbar-none">
          {filtered.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {t.category}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {formatTanggal(t.date)}
                  </span>
                </div>
                {t.note && (
                  <p className="mt-1 truncate text-sm text-slate-600 dark:text-slate-300">
                    {t.note}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`text-sm font-semibold ${
                    t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {t.type === 'income' ? '+' : '-'}
                  {formatRupiah(Number(t.amount))}
                </span>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(t)}
                  title="Hapus transaksi"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                {/* ❌ Modal yang tadinya di sini dihapus */}
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* ✅ 2. Modal dipindahkan ke sini (di luar filtered.map dan <ul>) */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-sm"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Hapus transaksi?
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Transaksi yang dihapus tidak dapat dikembalikan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(deleteTarget.id)
                  setDeleteTarget(null)
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700"
              >
                Ya, hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}