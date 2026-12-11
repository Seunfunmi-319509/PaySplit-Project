import { Link } from 'react-router-dom'

import {
    calculateAllocation,
    calculateRuleAmount,
} from './splitUtils'

import formatMoney from '../../utils/formatMoney'

const colors = [
    '#33a7f5',
    '#33f5f1',
    '#121212',
    '#0c466d',
    '#0f3795',
]

export default function SplitAllocation({
    rules,
    salary,
}) {
    const activeRules = rules.filter(
        rule => rule.status === 'active'
    )

    const allocation = calculateAllocation(
        rules,
        salary
    )

    const segments = activeRules.map((rule, index) => ({
        id: rule.id,
        name: rule.name,
        amount: calculateRuleAmount(rule, salary),
        color: colors[index % colors.length],
    }))

    const percentLabel = allocation.allocatedPercent == null
        ? 'Not configured'
        : `${Math.round(allocation.allocatedPercent)}% of Salary`

    const tiles = [
        ['Monthly Salary Baseline', formatMoney(salary), ''],
        ['Spend Account Remainder', formatMoney(allocation.remaining), allocation.remaining < 0 ? 'text-red-700' : 'text-[#0b7a16]'],
        ['Total Allocated', formatMoney(allocation.allocated), ''],
        ['Total Unallocated', formatMoney(Math.max(0, allocation.remaining ?? 0)), ''],
    ]

    const bar = (
        <div
            role="img"
            aria-label={
                allocation.allocatedPercent == null
                    ? 'Salary allocation unavailable'
                    : `${allocation.allocatedPercent.toFixed(1)} percent of salary allocated`
            }
            className="flex h-[26px] overflow-hidden rounded-lg bg-[#ececec]"
        >
            {salary > 0 && segments.map(segment => (
                <div
                    key={segment.id}
                    title={`${segment.name}: ${formatMoney(segment.amount)}`}
                    style={{
                        width: `${Math.max(0, segment.amount / salary * 100)}%`,
                        backgroundColor: segment.color,
                        backgroundImage:
                            'repeating-linear-gradient(135deg, transparent 0px, transparent 6px, rgba(255,255,255,0.1) 6px, rgba(255,255,255,0.1) 10px)',
                    }}
                    className="h-full shrink-0"
                />
            ))}
        </div>
    )

    return (
        <>
        {/* Mobile, Figma App Design / Split Rules (6334:11769) */}
        <section className="split-alloc-m lg:hidden" aria-label="Allocation progress">
            <div className="split-alloc-m-head">
                <span>Allocation Progress</span>
                <strong>{percentLabel}</strong>
            </div>
            {bar}
            <ul className="split-alloc-m-legend">
                {segments.map(segment => (
                    <li key={segment.id}><i style={{ backgroundColor: segment.color }} aria-hidden="true" />{segment.name}</li>
                ))}
                <li><i style={{ backgroundColor: '#d7d7d7' }} aria-hidden="true" />Spend Balance</li>
            </ul>
            <dl className="split-alloc-m-tiles">
                {tiles.map(([label, value, tone]) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd className={tone}>{value}</dd>
                    </div>
                ))}
            </dl>
            {salary == null && (
                <Link to="/salary" className="text-sm font-medium text-[#0876b9] underline">
                    Configure monthly salary
                </Link>
            )}
            {allocation.remaining < 0 && (
                <p role="alert" className="text-sm text-red-700">
                    Your configured allocations exceed your salary. Review your active rules.
                </p>
            )}
        </section>

        <section className="hidden lg:block space-y-[34px] rounded-[20px] bg-linear-to-b from-[#eaf6ff] to-transparent p-5 lg:p-[30px]">

            <div className="flex flex-wrap items-center justify-between gap-5">

                <div>

                    <p className="text-xs text-[#555653]">
                        Monthly Salary Baseline
                    </p>

                    <p className="mt-[6px] text-[28px] font-medium text-charcoal">
                        {formatMoney(salary)}
                    </p>

                    {salary == null && (

                        <Link
                            to="/salary"
                            className="mt-2 inline-block text-sm text-[#0876b9] underline"
                        >
                            Configure monthly salary
                        </Link>

                    )}

                </div>

                <div className="flex flex-wrap gap-6">

                    <div>

                        <p className="text-xs text-[#555653]">
                            Total Allocated
                        </p>

                        <p className="mt-1 text-lg font-medium">
                            {formatMoney(allocation.allocated)}
                        </p>

                    </div>

                    <div>

                        <p className="text-xs text-[#555653]">
                            Spend Account Remainder
                        </p>

                        <p className={`mt-1 text-lg font-medium ${
                            allocation.remaining < 0
                                ? 'text-red-700'
                                : 'text-[#0f9523]'
                        }`}>
                            {formatMoney(allocation.remaining)}
                        </p>

                    </div>

                </div>

            </div>

            <div className="space-y-3">

                <div className="flex flex-wrap justify-between gap-2 text-sm">

                    <p className="text-[#696969]">

                        Allocation Progress:{' '}

                        <span className="font-medium text-charcoal">
                            {allocation.allocatedPercent == null
                                ? 'Not configured'
                                : `${allocation.allocatedPercent.toFixed(1)}% of Salary`}
                        </span>

                    </p>

                    <p className="text-[#696969]">
                        {formatMoney(allocation.remaining)} unallocated
                    </p>

                </div>

                {bar}

                <div className="flex flex-wrap gap-x-[18px] gap-y-3">

                    {segments.map(segment => (

                        <div
                            key={segment.id}
                            className="flex items-center gap-2 text-sm"
                        >

                            <span
                                style={{
                                    backgroundColor: segment.color,
                                }}
                                className="size-[10px] rounded-full"
                            />

                            {segment.name}

                        </div>

                    ))}

                    <div className="flex items-center gap-2 text-sm">

                        <span className="size-[10px] rounded-full bg-[#d7d7d7]" />

                        Spend Balance

                    </div>

                </div>

                {allocation.remaining < 0 && (

                    <p role="alert" className="text-sm text-red-700">
                        Your configured allocations exceed your salary.
                        Review your active rules.
                    </p>

                )}

            </div>

        </section>
        </>
    )
}
