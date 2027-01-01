import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatRupiah } from '../../utils/format'
import { useTheme } from '../../context/ThemeContext'

const PIE_COLORS = [
  '#f43f5e', // rose
  '#f97316', // orange
  '#eab308', // yellow
  '#10b981', // emerald
  '#3b82f6', // blue
  '#8b5cf6', // violet
]

const RADIAN = Math.PI / 180

export default function ExpenseChart({ transactions }) {
  const { isDark } = useTheme()
  const [activeIndex, setActiveIndex] = useState(null)
  const [hoveredBarIndex, setHoveredBarIndex] = useState(null)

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

  const totalExpense = pieData.reduce((sum, item) => sum + item.value, 0)
  const activeItem = activeIndex !== null ? pieData[activeIndex] : null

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
    .slice(-7)
    .map((item) => ({
      ...item,
      label: new Date(item.date + 'T00:00:00').toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
      }),
    }))

  const handlePieClick = (_, index) => {
    setActiveIndex((prev) => (prev === index ? null : index))
  }
  const [barMode, setBarMode] = useState('all') // 'all' | 'income' | 'expense'

  // Custom Tooltip dengan hitung selisih otomatis
  const CustomBarTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null

    const row = payload[0].payload
    const net = row.income - row.expense

    return (
      <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
        <p className="mb-2 text-xs font-semibold text-slate-800 dark:text-slate-100">{label}</p>
        <div className="space-y-1 text-xs">
          <div className="flex items-center justify-between gap-5">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Pemasukan
            </span>
            <span className="font-semibold text-emerald-600">
              +{formatRupiah(row.income)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-5">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Pengeluaran
            </span>
            <span className="font-semibold text-rose-600">
              -{formatRupiah(row.expense)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-5 border-t border-slate-100 dark:border-slate-800 pt-1.5">
            <span className="text-slate-400">Selisih</span>
            <span
              className={`font-bold ${net >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
            >
              {net >= 0 ? '+' : ''}
              {formatRupiah(net)}
            </span>
          </div>
        </div>
      </div>
    )
  }
  // Helper batang dengan efek membal naik saat di-hover
  const renderAnimatedBar = (shadowColor) => (props) => {
    const { x, y, width, height, fill, index } = props
    if (!height || height <= 0) return null

    const isHovered = hoveredBarIndex === index
    const isDimmed = hoveredBarIndex !== null && !isHovered
    const radius = Math.min(7, width / 2, height)

    return (
      <g
        style={{
          transformOrigin: `${x + width / 2}px ${y + height}px`,
          transform: isHovered ? 'translateY(-4px) scaleY(1.03)' : 'translateY(0) scaleY(1)',
          filter: isHovered ? `drop-shadow(0 6px 12px ${shadowColor})` : 'none',
          transition:
            'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.25s ease',
          cursor: 'pointer',
        }}
      >
        <path
          d={`
          M${x},${y + height}
          L${x},${y + radius}
          Q${x},${y} ${x + radius},${y}
          L${x + width - radius},${y}
          Q${x + width},${y} ${x + width},${y + radius}
          L${x + width},${y + height}
          Z
        `}
          fill={fill}
        />
      </g>
    )
  }
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Grafik 1: Proporsi Pengeluaran per Kategori */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          Pengeluaran per Kategori
        </h2>

        {pieData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">
            Belum ada data pengeluaran.
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="relative h-56 w-full [&_*:focus]:outline-none">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={3}
                    cornerRadius={5}
                    onClick={handlePieClick}
                    className="cursor-pointer"
                    shape={(props) => {
                      const { midAngle, index, fill } = props
                      const isActive = index === activeIndex
                      const isDimmed = activeIndex !== null && !isActive

                      // Hitung arah geser keluar mengikuti sudut tengah potongan
                      const dx = isActive ? Math.cos(-midAngle * RADIAN) * 8 : 0
                      const dy = isActive ? Math.sin(-midAngle * RADIAN) * 8 : 0

                      return (
                        <g
                          style={{
                            transform: `translate(${dx}px, ${dy}px)`,
                            opacity: isDimmed ? 0.35 : 1,
                            filter: isActive
                              ? `drop-shadow(0 6px 10px ${fill}55)`
                              : 'none',
                            transition:
                              'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease, filter 0.25s ease',
                          }}
                        >
                          <Sector {...props} />
                        </g>
                      )
                    }}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatRupiah(Number(value))} />
                </PieChart>
              </ResponsiveContainer>

              {/* Info dinamis di tengah lubang donat */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="max-w-[90px] truncate text-[11px] font-medium text-slate-400">
                  {activeItem ? activeItem.name : 'Total'}
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {formatRupiah(activeItem ? activeItem.value : totalExpense)}
                </span>
                {activeItem && (
                  <span className="mt-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {((activeItem.value / totalExpense) * 100).toFixed(1)}%
                  </span>
                )}
              </div>
            </div>

            {/* Legend interaktif di bawah donat (ikut bisa diklik) */}
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {pieData.map((entry, index) => {
                const isActive = index === activeIndex
                const color = PIE_COLORS[index % PIE_COLORS.length]
                return (
                  <button
                    key={entry.name}
                    type="button"
                    onClick={() => handlePieClick(null, index)}
                    className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${isActive
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-emerald-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    {entry.name}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Grafik 2: Pemasukan vs Pengeluaran Harian */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Arus Uang (7 Tanggal Terakhir)
            </h2>
            <p className="text-xs text-slate-400">
              Arahkan kursor ke batang untuk detail selisih harian
            </p>
          </div>

          {/* Filter cepat */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {[
              { value: 'all', label: 'Semua' },
              { value: 'income', label: 'Masuk' },
              { value: 'expense', label: 'Keluar' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setBarMode(opt.value)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${barMode === opt.value
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {barData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">
            Belum ada data transaksi.
          </div>
        ) : (
          <div className="h-64 w-full [&_*:focus]:outline-none">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                barGap={5}
                margin={{ top: 14, right: 6, left: -12, bottom: 0 }}
                onMouseMove={(state) => {
                  if (state && state.activeTooltipIndex !== undefined) {
                    setHoveredBarIndex(state.activeTooltipIndex)
                  }
                }}
                onMouseLeave={() => setHoveredBarIndex(null)}
              >
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fb7185" />
                    <stop offset="100%" stopColor="#e11d48" />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? '#1e293b' : '#e2e8f0'}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) =>
                    v >= 1000000
                      ? `${(v / 1000000).toFixed(1)}jt`
                      : `${Math.round(v / 1000)}rb`
                  }
                />
                <Tooltip
                  content={<CustomBarTooltip />}
                  cursor={{ fill: '#f1f5f9', radius: 10 }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                />

                {(barMode === 'all' || barMode === 'income') && (
                  <Bar
                    dataKey="income"
                    name="Pemasukan"
                    fill="url(#incomeGrad)"
                    shape={renderAnimatedBar('rgba(16, 185, 129, 0.5)')}
                    isAnimationActive={true}
                    animationDuration={800}
                    animationBegin={0}
                    animationEasing="ease-out"
                  />
                )}

                {(barMode === 'all' || barMode === 'expense') && (
                  <Bar
                    dataKey="expense"
                    name="Pengeluaran"
                    fill="url(#expenseGrad)"
                    shape={renderAnimatedBar('rgba(244, 63, 94, 0.5)')}
                    isAnimationActive={true}
                    animationDuration={800}
                    animationBegin={150}
                    animationEasing="ease-out"
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}