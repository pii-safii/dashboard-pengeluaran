import { BarChart3, Home, List, Plus, User } from 'lucide-react'

const ITEMS = [
  { id: 'home', label: 'Beranda', icon: Home, slot: 0 },
  { id: 'chart', label: 'Grafik', icon: BarChart3, slot: 1 },
  { id: 'add', label: 'Catat', icon: Plus, slot: 2, isAction: true },
  { id: 'history', label: 'Riwayat', icon: List, slot: 3 },
  { id: 'profile', label: 'Akun', icon: User, slot: 4 },
]

const EASE = 'duration-500 ease-[cubic-bezier(0.34,1.35,0.64,1)]'

export default function MobileBottomNav({
  activeTab,
  onSelectTab,
  onOpenForm,
}) {
  const activeItem =
    ITEMS.find((item) => !item.isAction && item.id === activeTab) || ITEMS[0]
  const ActiveIcon = activeItem.icon
  const centerPct = (activeItem.slot + 0.5) * 20

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:hidden">
      <nav
        aria-label="Navigasi Mobile"
        className="pointer-events-auto relative mx-auto h-[72px] max-w-md drop-shadow-[0_12px_28px_rgba(15,23,42,0.16)] dark:drop-shadow-[0_14px_32px_rgba(0,0,0,0.55)]"
      >
        {/* Background Bar dengan Cekungan SVG 100% TRANSPARAN di atasnya */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px]">
          {/* Panel Kiri */}
          <div
            className={`absolute top-0 bottom-0 left-0 bg-white transition-all dark:bg-slate-900 ${EASE}`}
            style={{ width: `calc(${centerPct}% - 50px)` }}
          />

          {/* Potongan Tengah Cekungan SVG (bagian atas benar-benar transparan) */}
          <svg
            viewBox="0 0 104 72"
            preserveAspectRatio="none"
            className={`absolute top-0 h-full w-[104px] fill-white transition-all dark:fill-slate-900 ${EASE}`}
            style={{ left: `calc(${centerPct}% - 52px)` }}
          >
            <path d="M 0 0 C 18 0, 20 36, 52 36 C 84 36, 86 0, 104 0 L 104 72 L 0 72 Z" />
          </svg>

          {/* Panel Kanan */}
          <div
            className={`absolute top-0 right-0 bottom-0 bg-white transition-all dark:bg-slate-900 ${EASE}`}
            style={{ width: `calc(${100 - centerPct}% - 50px)` }}
          />
        </div>

        {/* Lingkaran Ikon Aktif Mengambang di Tengah Cekungan */}
        <div
          className={`pointer-events-none absolute -top-7 left-0 flex w-1/5 justify-center transition-transform ${EASE}`}
          style={{ transform: `translateX(${activeItem.slot * 100}%)` }}
        >
          <div className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 p-[3.5px] shadow-[0_10px_22px_-4px_rgba(37,99,235,0.58)]">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-blue-700 dark:bg-slate-900 dark:text-blue-400">
              <ActiveIcon
                key={activeItem.id}
                className="h-[22px] w-[22px]"
                strokeWidth={2.3}
              />
            </div>
          </div>
        </div>

        {/* 5 Tombol Menu */}
        <div className="relative z-10 grid h-full grid-cols-5 items-center pb-2.5">
          {ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = !item.isAction && item.id === activeTab

            if (item.isAction) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={onOpenForm}
                  aria-label="Catat Transaksi Baru"
                  className="flex h-full flex-col items-center justify-center transition active:scale-90"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-[0_6px_14px_-3px_rgba(37,99,235,0.55)]">
                    <Icon className="h-5 w-5" strokeWidth={3} />
                  </div>
                </button>
              )
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className="flex h-full flex-col items-center justify-end pb-1 transition active:scale-95"
              >
                {/* Ikon bawah hanya tampil saat tidak aktif */}
                <div
                  className={`flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? 'pointer-events-none h-0 translate-y-2 opacity-0'
                      : 'h-7 translate-y-0 text-slate-500 opacity-100 dark:text-slate-400'
                  }`}
                >
                  <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />
                </div>

                {/* Title hanya muncul saat tab aktif */}
                <span
                  className={`text-[11px] font-bold leading-none transition-all duration-300 ${
                    isActive
                      ? 'mb-1 max-h-4 translate-y-0 text-slate-900 opacity-100 dark:text-white'
                      : 'max-h-0 -translate-y-1 overflow-hidden text-transparent opacity-0'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>

        {/* Home indicator bar tipis */}
        {/* <div className="pointer-events-none absolute inset-x-0 bottom-1.5 mx-auto h-1 w-24 rounded-full bg-slate-200 dark:bg-slate-700" /> */}
      </nav>
    </div>
  )
}