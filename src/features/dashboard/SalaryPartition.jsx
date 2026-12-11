import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
} from 'recharts'

import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

import formatMoney from '../../utils/formatMoney'

export default function SalaryPartition({
    className = '',
    partition,
    currency = 'NGN',
}) {
    const wallets = partition?.toWallets ?? 0
    const beneficiaries = partition?.toBeneficiaries ?? 0
    const remaining = partition?.remaining ?? 0
    const remainingPercent = partition?.remainingPercent

    const total = wallets + beneficiaries + remaining

    const segments = [
        {
            name: 'Wallets',
            value: wallets,
            color: '#33a7f5',
        },
        {
            name: 'Beneficiaries',
            value: beneficiaries,
            color: '#171918',
        },
        {
            name: 'Remaining',
            value: remaining,
            color: '#e4e4e4',
        },
    ]

    const chartData = total > 0
        ? segments.filter(item => item.value > 0)
        : [{
            name: 'No allocation',
            value: 1,
            color: '#e4e4e4',
        }]

    return (
        <section className={`min-w-0 ${className} rounded-[24px] border border-navigation-border bg-[#f7f7f7] p-2 text-charcoal flex flex-col`}>

            <div className="flex items-center justify-between px-5 py-3">

                <h2 className="text-base">
                    Salary Partition
                </h2>

                <Link
                    to="/split-rules"
                    className="flex items-center gap-2 text-sm text-[#0876b9]"
                >
                    See rules
                    <ChevronRight size={18} />
                </Link>

            </div>

            <div className="flex flex-col flex-1 justify-between rounded-[20px] border border-navigation-border bg-white p-3 sm:p-5">

                <div className="relative mx-auto my-auto h-[260px] w-full max-w-[240px]">

                    <div
                        className="w-full h-full"
                        role="img"
                        aria-label={`Salary remaining: ${formatMoney(remaining, currency)}`}
                    >

                        <ResponsiveContainer width="100%" height="100%">

                            <PieChart>

                                <Pie
                                    data={chartData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius="76%"
                                    outerRadius="86%"
                                    startAngle={90}
                                    endAngle={-270}
                                    paddingAngle={total > 0 ? 4 : 0}
                                    cornerRadius={10}
                                    stroke="none"
                                >

                                    {chartData.map(item => (
                                        <Cell
                                            key={item.name}
                                            fill={item.color}
                                        />
                                    ))}

                                </Pie>

                                {total > 0 && (
                                    <Tooltip
                                        formatter={value =>
                                            formatMoney(value, currency)
                                        }
                                    />
                                )}

                            </PieChart>

                        </ResponsiveContainer>

                    </div>

                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">

                        <div className="w-[min(66%,158px)] aspect-square rounded-full border border-dashed border-gray-300 flex flex-col items-center justify-center text-center">

                            <p className="text-xs">
                                Salary Remaining
                            </p>

                            <p className="mt-2 text-xl font-semibold">
                                {formatMoney(remaining, currency)}
                            </p>

                            <p className="mt-2 text-xs text-green-700">
                                {partition?.baselineSalary == null || remainingPercent == null
                                    ? 'Percentage unavailable'
                                    : `${remainingPercent}% Left`}
                            </p>

                        </div>

                    </div>

                </div>

                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 mt-5">

                    <Link
                        to="/wallets"
                        className="min-w-0 flex items-center justify-between gap-1 border-l-4 border-primary pl-3"
                    >

                        <div className="min-w-0">

                            <p className="text-base font-semibold wrap-break-word">
                                {formatMoney(wallets, currency)}
                            </p>

                            <p className="mt-1 text-xs text-dashboard-muted wrap-anywhere">
                                Wallets
                            </p>

                        </div>

                        <ChevronRight
                            size={16}
                            className="shrink-0"
                        />

                    </Link>

                    <Link
                        to="/beneficiaries"
                        className="min-w-0 flex items-center justify-between gap-1 border-l-4 border-charcoal pl-3"
                    >

                        <div className="min-w-0">

                            <p className="text-base font-semibold wrap-break-word">
                                {formatMoney(beneficiaries, currency)}
                            </p>

                            <p className="mt-1 text-xs text-dashboard-muted wrap-anywhere">
                                Beneficiaries
                            </p>

                        </div>

                        <ChevronRight
                            size={16}
                            className="shrink-0"
                        />

                    </Link>

                </div>

            </div>

        </section>
    )
}