import { useState, useRef, useEffect } from "react";
import { PlusCircle, X } from "lucide-react";
import DatePicker from "../ui/DatePicker";

const CATEGORIES = {
  income: ["Gaji", "Uang Saku", "Freelance", "Bonus", "Lainnya"],
  expense: ["Makan", "Transport", "Belanja", "Tagihan", "Langganan", "Lainnya"],
};

export default function TransactionForm({ onAdd, onClose }) {
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Makan");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const categoryRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setIsCategoryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleTypeChange(newType) {
    setType(newType);
    setCategory(CATEGORIES[newType][0]);
  }

  // otomatis scroll input ke tengah layar setelah keyboard HP muncul
  function handleInputFocus(e) {
    setTimeout(() => {
      e.target.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 300);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    setSubmitting(true);
    const ok = await onAdd({
      type,
      amount: Number(amount),
      category,
      date,
      note: note.trim() || null,
    });
    setSubmitting(false);

    if (ok) {
      setAmount("");
      setNote("");
      onClose?.()
    }
  }

  return (
    // padding responsif (p-5 di HP, p-8 di desktop) + bisa scroll mengikuti tinggi keyboard (90dvh)
    <form
      onSubmit={handleSubmit}
      className="max-h-[90dvh] w-full overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-8"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Tambah Transaksi
        </h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            title="Tutup"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
        <button
          type="button"
          onClick={() => handleTypeChange("expense")}
          className={`rounded-lg py-2 text-sm font-medium transition ${
            type === "expense"
              ? "bg-white dark:bg-slate-900 text-rose-600 shadow-sm"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
          }`}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange("income")}
          className={`rounded-lg py-2 text-sm font-medium transition ${
            type === "income"
              ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
          }`}
        >
          Pemasukan
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
            Nominal (Rp)
          </label>
          <input
            type="text"
            inputMode="numeric"
            required
            placeholder="Contoh: 25.000"
            value={amount ? Number(amount).toLocaleString('id-ID') : ''}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
            onFocus={handleInputFocus}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base focus:border-slate-900 focus:outline-none sm:text-sm"
          />
        </div>

        <div ref={categoryRef} className="relative">
          <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
            Kategori
          </label>

          {/* Tombol dropdown (saat tertutup) */}
          <button
            type="button"
            onClick={() => setIsCategoryOpen((prev) => !prev)}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-300 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-base text-slate-800 dark:text-slate-100 shadow-sm transition hover:border-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 sm:text-sm"
          >
            <span>{category}</span>
            <svg
              className={`h-4 w-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
                isCategoryOpen ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Dropdown terbuka */}
          {isCategoryOpen && (
            <ul className="absolute z-30 mt-1.5 max-h-[150px] w-full overflow-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-lg">
              {CATEGORIES[type].map((cat) => (
                <li
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    setIsCategoryOpen(false);
                  }}
                  className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                    category === cat
                      ? "bg-slate-900 font-medium text-white"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>{cat}</span>
                  {category === cat && (
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* 👈 DIUBAH 4: blok Tanggal dikeluarkan dari categoryRef agar jaraknya rapi */}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
            Tanggal
          </label>
          <DatePicker value={date} onChange={setDate} />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
            Catatan (opsional)
          </label>
          <input
            type="text"
            placeholder="Contoh: Nasi padang siang"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onFocus={handleInputFocus}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base focus:border-slate-900 focus:outline-none sm:text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-600 disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" />
          {submitting ? "Menyimpan..." : "Simpan Transaksi"}
        </button>
      </div>
    </form>
  );
}