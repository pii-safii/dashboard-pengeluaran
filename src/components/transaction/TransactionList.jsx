import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { formatRupiah, formatTanggal } from '../../utils/format'

const INITIAL_VISIBLE = 6

export default function TransactionList({ transactions, onDelete, onEdit }) {
  const [filterType, setFilterType] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [isCategoryOpen, setIsCategoryOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  // Simpan snapshot terakhir agar teks snackbar tidak kosong saat animasi keluar
  const [snackbarData, setSnackbarData] = useState(null)

  const categoryRef = useRef(null)
  const isSnackbarOpen = Boolean(deleteTarget)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setIsCategoryOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (deleteTarget) setSnackbarData(deleteTarget)
  }, [deleteTarget])

  // Otomatis tutup snackbar setelah 5 detik jika tidak dipilih
  useEffect(() => {
    if (!deleteTarget) return
    const timer = setTimeout(() => setDeleteTarget(null), 5000)
    return () => clearTimeout(timer)
  }, [deleteTarget])

  // Daftar kategori unik mengikuti tipe yang sedang dipilih
  const categories = useMemo(() => {
    const source = transactions.filter((t) =>
      filterType === 'all' ? true : t.type === filterType
    )
    return Array.from(new Set(source.map((t) => t.category))).sort((a, b) =>
      a.localeCompare(b, 'id')
    )
  }, [transactions, filterType])

  // Reset kategori jika tidak ada di tipe transaksi baru
  useEffect(() => {
    if (filterCategory !== 'all' && !categories.includes(filterCategory)) {
      setFilterCategory('all')
    }
  }, [categories, filterCategory])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return transactions.filter((t) => {
      if (filterType !== 'all' && t.type !== filterType) return false
      if (filterCategory !== 'all' && t.category !== filterCategory) return false
      if (!q) return true
      const categoryMatch = String(t.category || '').toLowerCase().includes(q)
      const noteMatch = String(t.note || '').toLowerCase().includes(q)
      const amountMatch = String(t.amount || '').includes(q)
      return categoryMatch || noteMatch || amountMatch
    })
  }, [transactions, filterType, filterCategory, searchQuery])

  const visibleTransactions = showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE)
  const hasMore = filtered.length > INITIAL_VISIBLE
  const isFiltered =
    filterType !== 'all' || filterCategory !== 'all' || searchQuery.trim() !== ''

  const categoryOptions = ['all', ...categories]

  return (
    <div className="neu-card rounded-[28px] p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Riwayat Transaksi
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {isFiltered
              ? `Menampilkan ${filtered.length} dari ${transactions.length} transaksi`
              : `${transactions.length} transaksi tercatat`}
          </p>
        </div>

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
                  setShowAll(false)
                  setExpandedId(null)
                  setDeleteTarget(null)
                  setIsCategoryOpen(false)
                }}
                className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 sm:min-h-0 ${
                  isActive
                    ? 'neu-btn-primary !text-white'
                    : 'text-slate-600 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Bar pencarian & dropdown kategori kustom */}
      {transactions.length > 0 && (
        <div className="mb-4 flex flex-col gap-2.5 sm:flex-row">
          <div className="neu-inset relative flex-1 rounded-full">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setShowAll(false)
                setExpandedId(null)
              }}
              placeholder="Cari kategori, catatan, nominal..."
              aria-label="Cari transaksi"
              className="w-full bg-transparent py-2.5 pl-11 pr-9 text-base text-slate-800 placeholder:text-slate-500 focus:outline-none sm:text-sm dark:text-slate-100 dark:placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Dropdown Kategori Kustom (selaras dengan TransactionForm) */}
          <div ref={categoryRef} className="relative sm:w-52">
            <button
              type="button"
              onClick={() => setIsCategoryOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isCategoryOpen}
              className="neu-inset flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/40 sm:min-h-[40px] dark:text-slate-100"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Tag className="h-4 w-4 shrink-0 text-blue-700/75 dark:text-blue-400/80" />
                <span className="truncate">
                  {filterCategory === 'all' ? 'Semua Kategori' : filterCategory}
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${
                  isCategoryOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div
              role="listbox"
              aria-label="Filter kategori"
              inert={!isCategoryOpen}
              className={`absolute right-0 z-30 mt-2 w-full origin-top transition-all duration-150 ease-out ${
                isCategoryOpen
                  ? 'translate-y-0 scale-100 opacity-100 pointer-events-auto'
                  : '-translate-y-1 scale-95 opacity-0 pointer-events-none'
              }`}
            >
              <ul className="neu-card max-h-56 overflow-auto rounded-2xl border border-slate-200/70 p-1.5 shadow-xl dark:border-slate-700/80 scrollbar-none">
                {categoryOptions.map((cat) => {
                  const isSelected = filterCategory === cat
                  const label = cat === 'all' ? 'Semua Kategori' : cat
                  return (
                    <li
                      key={cat}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setFilterCategory(cat)
                        setShowAll(false)
                        setExpandedId(null)
                        setIsCategoryOpen(false)
                      }}
                      className={`flex min-h-[40px] cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-sm transition-colors ${
                        isSelected
                          ? 'neu-btn-primary font-semibold !text-white'
                          : 'text-slate-700 hover:bg-blue-50/80 dark:text-slate-200 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <span className="truncate">{label}</span>
                      {isSelected && <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="neu-inset rounded-2xl py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {isFiltered
            ? 'Tidak ada transaksi yang cocok dengan filter.'
            : 'Belum ada transaksi yang ditampilkan.'}
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {visibleTransactions.map((t) => {
              const isIncome = t.type === 'income'
              const isSelected = deleteTarget?.id === t.id
              const isDimmed = Boolean(deleteTarget) && !isSelected
              const isExpanded = expandedId === t.id

              return (
                <li
                  key={t.id}
                  onClick={() =>
                    setExpandedId((prev) => (prev === t.id ? null : t.id))
                  }
                  className={`neu-inset cursor-pointer rounded-2xl px-3.5 py-3 transition-all duration-200 sm:cursor-default ${
                    isSelected
                      ? 'bg-rose-50/80 ring-2 ring-rose-500 dark:bg-rose-950/35'
                      : isExpanded
                        ? 'ring-1 ring-blue-500/35 sm:ring-0'
                        : ''
                  } ${isDimmed ? 'opacity-55' : 'opacity-100'}`}
                >
                  {/* Baris utama: selalu 2 baris seragam di mobile & desktop */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`neu-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isSelected
                            ? 'text-rose-600 dark:text-rose-400'
                            : isIncome
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isSelected ? (
                          <Trash2 className="h-4 w-4" />
                        ) : isIncome ? (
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
                          {isSelected && (
                            <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-900/60 dark:text-rose-300">
                              Akan dihapus
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {formatTanggal(t.date)}
                          {t.note ? ` · ${t.note}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`tabular-nums text-sm font-bold ${
                          isSelected
                            ? 'text-rose-600 line-through decoration-rose-400/80 dark:text-rose-400'
                            : isIncome
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatRupiah(Number(t.amount))}
                      </span>

                      {/* Tombol ikon bulat khusus desktop */}
                      <div className="hidden items-center gap-1.5 sm:flex">
                        {onEdit && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setDeleteTarget(null)
                              onEdit(t)
                            }}
                            title="Edit transaksi"
                            aria-label={`Edit transaksi ${t.category}`}
                            className="neu-badge flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors duration-150 hover:text-blue-600 active:scale-95 dark:text-slate-400 dark:hover:text-blue-400"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setDeleteTarget(isSelected ? null : t)
                          }}
                          title="Hapus transaksi"
                          aria-label={`Hapus transaksi ${t.category}`}
                          className={`neu-badge flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-150 active:scale-95 ${
                            isSelected
                              ? 'bg-rose-600 !text-white'
                              : 'text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400'
                          }`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Mobile: detail catatan penuh + tombol Edit & Hapus slide halus */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`grid transition-all duration-200 ease-out sm:hidden ${
                      isExpanded
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      {t.note && (
                        <p className="mt-2.5 border-t border-slate-300/40 pt-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-700/50 dark:text-slate-300">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            Catatan:{' '}
                          </span>
                          {t.note}
                        </p>
                      )}

                      <div
                        className={`flex items-center justify-end gap-2 pt-2.5 ${
                          t.note
                            ? ''
                            : 'mt-2.5 border-t border-slate-300/40 dark:border-slate-700/50'
                        }`}
                      >
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTarget(null)
                              setExpandedId(null)
                              onEdit(t)
                            }}
                            aria-label={`Edit transaksi ${t.category}`}
                            className="neu-badge inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-blue-600 transition-transform active:scale-95 dark:text-blue-400"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteTarget(t)
                            setExpandedId(null)
                          }}
                          aria-label={`Hapus transaksi ${t.category}`}
                          className="neu-badge inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-600 transition-transform active:scale-95 dark:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          {hasMore && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="neu-inset mt-4 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-300"
            >
              {showAll ? (
                <>
                  Tampilkan lebih sedikit
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Lihat semua ({filtered.length} transaksi)
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </>
      )}

      {/* Snackbar / Toast mengambang dengan animasi slide-up halus */}
      <div
        role="alertdialog"
        aria-label="Konfirmasi hapus transaksi"
        inert={!isSnackbarOpen}
        className={`fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+7rem)] z-50 mx-auto max-w-sm transition-all duration-250 ease-out md:bottom-6 ${
          isSnackbarOpen
            ? 'translate-y-0 scale-100 opacity-100 pointer-events-auto'
            : 'translate-y-4 scale-95 opacity-0 pointer-events-none'
        }`}
      >
        {snackbarData && (
          <div className="neu-card flex items-center justify-between gap-3 rounded-full border border-rose-200/80 px-4 py-2.5 shadow-xl dark:border-rose-900/70">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                Hapus {snackbarData.category}?
              </p>
              <p className="tabular-nums text-[11px] text-rose-600 dark:text-rose-400">
                {formatRupiah(Number(snackbarData.amount))}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur()
                  setDeleteTarget(null)
                }}
                aria-label="Batal hapus"
                className="neu-badge flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-transform active:scale-95 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  if (!deleteTarget) return
                  e.currentTarget.blur()
                  onDelete(deleteTarget.id)
                  setDeleteTarget(null)
                }}
                className="min-h-[36px] rounded-full bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-rose-600/30 transition-colors hover:bg-rose-700 active:scale-95"
              >
                Hapus
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}