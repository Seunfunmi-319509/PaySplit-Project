import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ReferenceLine,
} from 'recharts'

import api from '../../services/api'
import formatMoney from '../../utils/formatMoney'

function formatPeriod(period) {
    const date = new Date(
        period.length === 7
            ? `${period}-01T12:00:00Z`
            : `${period}T12:00:00Z`
    )

    return date.toLocaleDateString('en-NG', {
        month: 'short',
        ...(period.length > 7 ? { day: 'numeric' } : {}),
        timeZone: 'Africa/Lagos',
    })
}

function getDateRange(days) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Lagos',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date())

    const getPart = type =>
        parts.find(part => part.type === type)?.value

    const to = `${getPart('year')}-${getPart('month')}-${getPart('day')}`

    const start = new Date(`${to}T12:00:00Z`)

    start.setUTCDate(
        start.getUTCDate() - Number(days) + 1
    )

    return {
        from: start.toISOString().slice(0, 10),
        to,
    }
}

export default function CashFlowChart() {
    const [range, setRange] = useState('default')

    const query = useQuery({
        queryKey: ['dashboard', 'cash-flow', range],

        queryFn: async () => {
            const response = await api.get('/dashboard/cash-flow', {
                params: range === 'default'
                    ? {}
                    : getDateRange(range),
            })

            return response.data
        },
    })

    const { data, isPending, isError, refetch } = query

    const chartData = (data?.buckets ?? []).map(bucket => ({
        period: formatPeriod(bucket.period),
        wallets: bucket.toWallets,
        beneficiaries: -Math.abs(bucket.toBeneficiaries),
    }))

    const hasActivity = chartData.some(
        item => item.wallets !== 0 || item.beneficiaries !== 0
    )

    const change = data?.monthOverMonth?.changePercent

    return (
        <section className="min-w-0 px-2 py-4 lg:px-5 lg:min-h-[460px] text-charcoal">

            <h2 className="text-base">
                Salary Allocation & Split Cash Flow
            </h2>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">

                <div className="flex flex-wrap items-baseline gap-2">

                    <p className="text-[32px] font-medium">
                        {formatMoney(data?.totals?.inflow)}
                    </p>

                    {change != null && (
                        <>
                            <span className={`text-xs ${
                                change >= 0
                                    ? 'text-green-700'
                                    : 'text-red-700'
                            }`}>
                                {change > 0 ? '+' : ''}
                                {change}%
                            </span>

                            <span className="text-xs text-dashboard-muted">
                                from last month
                            </span>
                        </>
                    )}

                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">

                    <span className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary" />
                        Wallets
                    </span>

                    <span className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-charcoal" />
                        Beneficiaries
                    </span>

                    <select
                        aria-label="Cash flow date range"
                        value={range}
                        onChange={event => setRange(event.target.value)}
                        className="h-10 rounded-xl border border-navigation-border bg-[#faf9f6] px-3 text-sm"
                    >
                        <option value="default">
                            Last 9 months
                        </option>

                        <option value="30">
                            Last 30 days
                        </option>

                        <option value="7">
                            Last 7 days
                        </option>

                    </select>

                </div>

            </div>

            {data && (
                <p className="mt-3 text-xs text-dashboard-muted">
                    {data.from} — {data.to}
                </p>
            )}

            {isPending ? (

                <div
                    role="status"
                    className="mt-6 h-[298px] rounded-xl bg-gray-100 animate-pulse"
                >
                    <span className="sr-only">
                        Loading cash flow
                    </span>
                </div>

            ) : isError ? (

                <div className="h-[298px] flex flex-col items-center justify-center gap-3">

                    <p className="text-sm text-red-700">
                        Unable to load cash flow.
                    </p>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="text-sm text-[#0876b9] underline"
                    >
                        Try again
                    </button>

                </div>

            ) : (

                <div className="mt-5">

                    <div
                        className="h-[298px] w-full select-none"
                        role="img"
                        aria-label="Chart comparing wallet allocations and beneficiary transfers"
                    >
                        <ResponsiveContainer width="100%" height="100%">

                            <BarChart
                                data={chartData}
                                stackOffset="sign"
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: 5,
                                    bottom: 10,
                                }}
                            >

                                <defs>
                                    <linearGradient
                                        id="walletGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop offset="0%" stopColor="#33a7f5" />
                                        <stop offset="100%" stopColor="#eaf6ff" />
                                    </linearGradient>

                                    <linearGradient
                                        id="beneficiaryGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop offset="0%" stopColor="#f4f4f3" />
                                        <stop offset="100%" stopColor="#171918" />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    stroke="#e4e4e4"
                                    strokeDasharray="6 6"
                                    vertical={true}
                                />

                                <XAxis
                                    dataKey="period"
                                    tick={{
                                        fontSize: 11,
                                        fill: '#555653',
                                    }}
                                    tickLine={false}
                                    axisLine={{
                                        stroke: '#e4e4e4',
                                    }}
                                />

                                <YAxis
                                    tick={{
                                        fontSize: 11,
                                        fill: '#555653',
                                    }}
                                    tickLine={false}
                                    axisLine={false}
                                    width={80}
                                    domain={
                                        hasActivity
                                            ? ['auto', 'auto']
                                            : [-100000, 100000]
                                    }
                                    tickFormatter={value =>
                                        formatMoney(value)
                                    }
                                />

                                <ReferenceLine
                                    y={0}
                                    stroke="#555653"
                                    strokeDasharray="8 8"
                                />

                                {hasActivity && (
                                    <Tooltip
                                        cursor={{
                                            fill: '#eaf6ff',
                                            opacity: 0.4,
                                        }}
                                        formatter={(value, name) => [
                                            formatMoney(Math.abs(value)),
                                            name,
                                        ]}
                                    />
                                )}

                                <Bar
                                    dataKey="wallets"
                                    name="Wallets"
                                    stackId="cash-flow"
                                    fill="url(#walletGradient)"
                                    radius={[12, 12, 0, 0]}
                                    maxBarSize={77}
                                />

                                <Bar
                                    dataKey="beneficiaries"
                                    name="Beneficiaries"
                                    stackId="cash-flow"
                                    fill="url(#beneficiaryGradient)"
                                    radius={[0, 0, 12, 12]}
                                    maxBarSize={77}
                                />

                            </BarChart>

                        </ResponsiveContainer>
                    </div>

                    {!hasActivity && (
                        <p className="mt-3 text-center text-sm text-dashboard-muted">
                            Your salary allocations will appear here
                            once you start receiving and splitting
                            your salary.
                        </p>
                    )}

                </div>

            )}

        </section>
    )
}