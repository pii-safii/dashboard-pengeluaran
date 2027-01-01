import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { DAYS, MONTHS, parseISO, toISO } from "../../utils/date";

export default function DatePicker({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => parseISO(value));
  const ref = useRef(null);

  const selectedDate = value ? parseISO(value) : null;
  const todayISO = toISO(new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectDay = (day) => {
    onChange(toISO(new Date(year, month, day)));
    setIsOpen(false);
  };

  const displayValue = selectedDate
    ? `${selectedDate.getDate()} ${MONTHS[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`
    : "Pilih tanggal";

  return (
    <div ref={ref} className="relative">
      {/* Tombol input tanggal (pil .neu-inset seragam dengan Nominal/Kategori/Catatan) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="neu-inset flex w-full cursor-pointer items-center justify-between rounded-full px-5 py-3 text-sm font-medium text-slate-800 transition focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:text-slate-100"
      >
        <span className="flex items-center gap-2.5">
          <Calendar className="h-4 w-4 text-blue-700/75 dark:text-blue-400/80" />
          {displayValue}
        </span>
      </button>

      {/* Popup kalender custom (tanpa halo putih bocor ke backdrop) */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[2px] dark:bg-black/60"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="w-full max-w-[310px] rounded-[28px] bg-[#e7eef6] p-5 shadow-[0_20px_48px_rgba(15,23,42,0.28)] dark:bg-[#0c172b] dark:shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header bulan & navigasi */}
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                aria-label="Bulan sebelumnya"
                className="neu-badge flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:text-blue-700 active:scale-95 dark:text-slate-300 dark:hover:text-blue-400"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {MONTHS[month]} {year}
              </span>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                aria-label="Bulan berikutnya"
                className="neu-badge flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:text-blue-700 active:scale-95 dark:text-slate-300 dark:hover:text-blue-400"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Nama hari */}
            <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              {DAYS.map((day) => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Grid tanggal */}
            <div className="grid grid-cols-7 place-items-center gap-1 text-center text-sm">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const iso = toISO(new Date(year, month, day));
                const isSelected = iso === value;
                const isToday = iso === todayISO;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleSelectDay(day)}
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-xs font-semibold transition active:scale-95 ${
                      isSelected
                        ? "neu-btn-primary text-white"
                        : isToday
                          ? "neu-inset font-bold text-blue-700 ring-1 ring-blue-500/40 dark:text-blue-400"
                          : "text-slate-700 hover:bg-white/60 dark:text-slate-200 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Tombol cepat */}
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-300/60 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="neu-badge cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600 transition active:scale-95 dark:text-slate-300"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setViewDate(now);
                  onChange(toISO(now));
                  setIsOpen(false);
                }}
                className="neu-btn-primary cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-white transition active:scale-95"
              >
                Hari ini
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}