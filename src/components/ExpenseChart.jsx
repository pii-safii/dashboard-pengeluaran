import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatRupiah } from '../utils/format'

const PIE_COLORS = [
  '#f43f5e', // rose
  '#f97316', // orange
  '#eab308', // yellow
  '#10b981', // emerald
  '#3b82f6', // blue
  '#8b5cf6', // violet
]

export default function ExpenseChart({ transactions }) {
  // 1. Kelompokkan pengeluaran per kategori
  const expenseByCategory = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount)
      return acc
    }, {})

  const pieData = Object.entries(expenseByCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  // 2. Kelompokkan pemasukan & pengeluaran per tanggal (diurutkan naik)
  const dailyMap = transactions.reduce((acc, t) => {
    if (!acc[t.date]) {
      acc[t.date] = { date: t.date, income: 0, expense: 0 }
    }
    acc[t.date][t.type] += Number(t.amount)
    return acc
  }, {})

  const barData = Object.values(dailyMap)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7) // tampilkan 7 tanggal transaksi terakhir
    .map((item) => ({
      ...item,
      label: new Date(item.date + 'T00:00:00').toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
      }),
    }))

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Grafik 1: Proporsi Pengeluaran per Kategori */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Pengeluaran per Kategori
        </h2>

        {pieData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">
            Belum ada data pengeluaran.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatRupiah(Number(value))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Grafik 2: Pemasukan vs Pengeluaran Harian */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Arus Kas (7 Tanggal Terakhir)
        </h2>

        {barData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">
            Belum ada data transaksi.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(v) =>
                    v >= 1000000
                      ? `${(v / 1000000).toFixed(1)}jt`
                      : `${Math.round(v / 1000)}rb`
                  }
                />
                <Tooltip formatter={(value) => formatRupiah(Number(value))} />
                <Legend />
                <Bar
                  dataKey="income"
                  name="Pemasukan"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="expense"
                  name="Pengeluaran"
                  fill="#f43f5e"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}