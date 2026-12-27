import { ArrowUpRight, Wallet } from 'lucide-react'

export default function Header({ totalCount = 0 }) {
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  function scrollToForm() {
    const el = document.getElementById('form-transaksi')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5">
        {/* Kiri: Brand & Subjudul */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight tracking-tight text-slate-900 sm:text-lg">
              DompetKu
            </h1>
            <p className="text-xs text-slate-500">{today}</p>
          </div>
        </div>

        {/* Kanan: Status DB & Tombol Aksi */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Supabase Aktif · {totalCount} transaksi</span>
          </div>

          <button
            type="button"
            onClick={scrollToForm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 sm:text-sm"
          >
            <span>Catat Baru</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  )
}