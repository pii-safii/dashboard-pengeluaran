import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, FileText, Pencil, PlusCircle, Tag, X } from "lucide-react";
import DatePicker from "../ui/DatePicker";

const CATEGORIES = {
  income: ["Gaji", "Uang Saku", "Freelance", "Bonus", "Lainnya"],
  expense: ["Makan", "Transport", "Belanja", "Tagihan", "Langganan", "Lainnya"],
};

export default function TransactionForm({ onAdd, onClose, initialData = null }) {
  const isEdit = Boolean(initialData?.id);

  const [type, setType] = useState(initialData?.type || "expense");
  const [amount, setAmount] = useState(
    initialData?.amount ? String(initialData.amount) : ""
  );
  const [category, setCategory] = useState(
    initialData?.category || CATEGORIES[initialData?.type || "expense"][0]
  );
  const [date, setDate] = useState(
    initialData?.date
      ? String(initialData.date).slice(0, 10)
      : new Date().toISOString().split("T")[0]
  );
  const [note, setNote] = useState(initialData?.note || "");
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
    if (!CATEGORIES[newType].includes(category)) {
      setCategory(CATEGORIES[newType][0]);
    }
    setIsCategoryOpen(false);
  }

  // Otomatis scroll input ke tengah layar setelah keyboard HP muncul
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
      if (!isEdit) {
        setAmount("");
        setNote("");
      }
      onClose?.();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-h-[90dvh] w-full overflow-y-auto rounded-t-[32px] bg-[#e7eef6] p-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] shadow-[0_-12px_40px_rgba(15,23,42,0.22)] dark:bg-[#0c172b] dark:shadow-[0_-12px_40px_rgba(0,0,0,0.65)] sm:rounded-[32px] sm:p-7 scrollbar-none"
    >
      {/* Handle bar khusus bottom sheet mobile */}
      <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-slate-300/80 dark:bg-slate-700 sm:hidden" />

      {/* Header Form */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {isEdit ? "Edit Transaksi" : "Tambah Transaksi"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isEdit
              ? "Perbarui rincian transaksi yang tersimpan"
              : "Catat pemasukan atau pengeluaranmu"}
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="neu-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:text-blue-700 active:scale-95 sm:h-9 sm:w-9 dark:text-slate-300 dark:hover:text-blue-400"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Switch Jenis Transaksi (Neumorphism Inset) */}
      <div className="neu-inset mb-5 grid grid-cols-2 gap-1.5 rounded-full p-1">
        <button
          type="button"
          onClick={() => handleTypeChange("expense")}
          className={`min-h-[40px] rounded-full py-2.5 text-xs font-semibold transition-colors sm:min-h-0 sm:py-2 sm:text-sm ${
            type === "expense"
              ? "bg-rose-600 text-white shadow-md shadow-rose-600/30"
              : "text-slate-600 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
          }`}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange("income")}
          className={`min-h-[40px] rounded-full py-2.5 text-xs font-semibold transition-colors sm:min-h-0 sm:py-2 sm:text-sm ${
            type === "income"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
              : "text-slate-600 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
          }`}
        >
          Pemasukan
        </button>
      </div>

      <div className="space-y-4">
        {/* Nominal (Rp) */}
        <div>
          <label className="mb-1.5 block px-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Nominal
          </label>
          <div className="neu-inset flex items-center gap-2.5 rounded-full px-5 py-3 transition focus-within:ring-2 focus-within:ring-blue-500/40">
            <span className="text-sm font-bold text-blue-700 dark:text-blue-400">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              required
              placeholder="25.000"
              value={amount ? Number(amount).toLocaleString("id-ID") : ""}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
              onFocus={handleInputFocus}
              className="tabular-nums w-full bg-transparent text-base font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400 sm:text-sm"
            />
          </div>
        </div>

        {/* Kategori Dropdown */}
        <div ref={categoryRef} className="relative">
          <label className="mb-1.5 block px-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Kategori
          </label>
          <button
            type="button"
            onClick={() => setIsCategoryOpen((prev) => !prev)}
            className="neu-inset flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-full px-5 py-3 text-sm font-medium text-slate-800 transition focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:text-slate-100"
          >
            <span className="flex items-center gap-2.5">
              <Tag className="h-4 w-4 text-blue-700/75 dark:text-blue-400/80" />
              {category}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                isCategoryOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isCategoryOpen && (
            <ul className="neu-card absolute z-30 mt-2 max-h-[180px] w-full overflow-auto rounded-2xl border border-slate-200/70 p-1.5 dark:border-slate-700/80 scrollbar-none">
              {CATEGORIES[type].map((cat) => {
                const isSelected = category === cat;
                return (
                  <li
                    key={cat}
                    onClick={() => {
                      setCategory(cat);
                      setIsCategoryOpen(false);
                    }}
                    className={`flex min-h-[40px] cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                      isSelected
                        ? "neu-btn-primary font-semibold !text-white"
                        : "text-slate-700 hover:bg-blue-50/70 dark:text-slate-200 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <span>{cat}</span>
                    {isSelected && <Check className="h-4 w-4" strokeWidth={2.5} />}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Tanggal */}
        <div>
          <label className="mb-1.5 block px-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Tanggal
          </label>
          <DatePicker value={date} onChange={setDate} />
        </div>

        {/* Catatan (opsional) */}
        <div>
          <label className="mb-1.5 block px-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Catatan{" "}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              (opsional)
            </span>
          </label>
          <div className="neu-inset flex items-center gap-2.5 rounded-full px-5 py-3 transition focus-within:ring-2 focus-within:ring-blue-500/40">
            <FileText className="h-4 w-4 shrink-0 text-blue-700/75 dark:text-blue-400/80" />
            <input
              type="text"
              placeholder={
                type === "income"
                  ? "Contoh: Gaji bulanan"
                  : "Contoh: Nasi padang siang"
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onFocus={handleInputFocus}
              className="w-full bg-transparent text-base text-slate-800 placeholder:text-slate-500 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-400 sm:text-sm"
            />
          </div>
        </div>

        {/* Tombol Simpan */}
        <button
          type="submit"
          disabled={submitting}
          className="neu-btn-primary mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold tracking-wide text-white transition active:scale-[0.98] disabled:opacity-65"
        >
          {isEdit ? <Pencil className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
          {submitting
            ? "Menyimpan..."
            : isEdit
              ? "Simpan Perubahan"
              : "Simpan Transaksi"}
        </button>
      </div>
    </form>
  );
}