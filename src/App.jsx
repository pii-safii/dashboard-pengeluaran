import { useEffect, useState } from 'react'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import SummaryCards from './components/dashboard/SummaryCards'
import ExpenseChart from './components/dashboard/ExpenseChart'
import TransactionForm from './components/transaction/TransactionForm'
import TransactionList from './components/transaction/TransactionList'

// Pastikan format date selalu YYYY-MM-DD dan amount bertipe number
function normalizeTx(tx) {
  return {
    ...tx,
    amount: Number(tx.amount),
    date: String(tx.date).slice(0, 10),
  }
}

export default function App() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(e) {
    if (e.key === 'Escape') setIsFormOpen(false)
  }
  if (isFormOpen) {
    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden' // 🔒 kunci scroll halaman belakang
  }
  return () => {
    window.removeEventListener('keydown', handleKeyDown)
    document.body.style.overflow = '' // 🔓 kembalikan saat modal ditutup
  }
  }, [isFormOpen])

  useEffect(() => {
    fetchTransactions()

    // Sinkronisasi otomatis setiap 5 detik
    const interval = setInterval(() => {
      fetchTransactions({ silent: true })
    }, 5000)

    // Langsung sinkron saat pindah balik ke tab/jendela ini
    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        fetchTransactions({ silent: true })
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  async function fetchTransactions({ silent = false } = {}) {
    if (!silent) setLoading(true)
    try {
      const res = await fetch('/api/transactions')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memuat data')
      setTransactions(data.map(normalizeTx))
      setError(null)
    } catch (err) {
      if (!silent) setError(err.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }

  async function handleAddTransaction(newTx) {
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTx),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan transaksi')
      setTransactions((prev) => [normalizeTx(data), ...prev])
      setError(null)
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function handleDeleteTransaction(id) {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Gagal menghapus transaksi')
      setTransactions((prev) => prev.filter((t) => t.id !== id))
      setError(null)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        totalCount={transactions.length}
        onOpenForm={() => setIsFormOpen(true)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            Error: {error}
          </div>
        )}
        {loading ? (
    <p className="text-sm text-slate-500">Memuat data...</p>
  ) : (
    <div className="space-y-6">
      <SummaryCards transactions={transactions} />
      <ExpenseChart transactions={transactions} />
      <TransactionList
        transactions={transactions}
        onDelete={handleDeleteTransaction}
      />
    </div>
  )}
</main>

      <Footer />
      {/* Popup / Modal Tambah Transaksi */}
      {isFormOpen && (
        <div
          onClick={() => setIsFormOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md"
          >
            <TransactionForm
              onAdd={handleAddTransaction}
              onClose={() => setIsFormOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}