import { useState, useRef, useEffect } from "react";
import { MONTHS, DAYS, parseISO, toISO } from "../../utils/date";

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
      {/* Tombol input tanggal */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-300 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 shadow-sm transition hover:border-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
      >
        <span>{displayValue}</span>
        <svg className="h-4 w-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </button>

      {/* Popup kalender custom */}
      {isOpen && (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[1px]"
            onClick={() => setIsOpen(false)}
        >
            <div
            className="w-full max-w-[300px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            >
            {/* Header bulan & navigasi */}
            <div className="mb-3 flex items-center justify-between">
                <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="cursor-pointer rounded-lg p-1.5 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100"
                >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                </button>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {MONTHS[month]} {year}
                </span>
                <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="cursor-pointer rounded-lg p-1.5 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100"
                >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
                </button>
            </div>

            {/* Nama hari */}
            <div className="mb-1 grid grid-cols-7 text-center text-xs font-medium text-slate-400">
                {DAYS.map((day) => (
                <div key={day} className="py-1">{day}</div>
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
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-xs font-medium transition ${
                        isSelected
                        ? "bg-slate-800 text-white shadow-sm"
                        : isToday
                            ? "bg-slate-200 font-semibold text-slate-800 dark:text-slate-100 ring-1 ring-slate-300"
                            : "text-slate-700 dark:text-slate-200 hover:bg-slate-100"
                    }`}
                    >
                    {day}
                    </button>
                );
                })}
            </div>

            {/* Tombol cepat */}
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2.5">
                <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-slate-400 transition hover:bg-slate-100"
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
                className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-slate-800 dark:text-slate-100 transition hover:bg-slate-200"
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