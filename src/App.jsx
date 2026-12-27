import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import SummaryCards from './components/SummaryCards'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'

export default function App() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchTransactions()
  }, [])

  async function fetchTransactions() {
    setLoading(true)
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false })
      .order('id', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setTransactions(data)
      setError(null)
    }
    setLoading(false)
  }

  async function handleAddTransaction(newTx) {
    const { data, error } = await supabase
      .from('transactions')
      .insert([newTx])
      .select()
      .single()

    if (error) {
      setError(error.message)
      return false
    }

    setTransactions((prev) => [data, ...prev])
    return true
  }

  async function handleDeleteTransaction(id) {
    const { error } = await supabase.from('transactions').delete().eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">
            Dashboard Pengeluaran Pribadi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau arus kas harianmu, tersimpan otomatis di Supabase.
          </p>
        </header>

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

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <TransactionForm onAdd={handleAddTransaction} />
              </div>
              <div className="lg:col-span-7">
                <TransactionList
                  transactions={transactions}
                  onDelete={handleDeleteTransaction}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}