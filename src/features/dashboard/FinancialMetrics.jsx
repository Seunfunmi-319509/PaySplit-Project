import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
    Eye,
    EyeOff,
    ChevronRight,
    ArrowUp,
} from 'lucide-react'

import formatMoney from '../../utils/formatMoney'

function MetricCard({
    title,
    value,
    path,
    children,
}) {
    return (
        <article className="min-w-0 min-h-[168px] rounded-[24px] bg-linear-to-b from-[#e8f4fc] to-transparent p-5">

            <Link
                to={path}
                className="flex items-center justify-between gap-2"
            >
                <h2 className="text-base">
                    {title}
                </h2>

                <ChevronRight
                    size={22}
                    className="shrink-0 text-dashboard-muted"
                />
            </Link>

            <p className="mt-9 text-[clamp(22px,2.3vw,34px)] font-semibold leading-tight wrap-break-word">
                {value}
            </p>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-dashboard-muted">
                {children}
            </div>

        </article>
    )
}

export default function FinancialMetrics({ data }) {
    const [showBalance, setShowBalance] = useState(true)

    const account = data.salaryAccount
    const currency = account?.currency ?? 'NGN'

    const allocation = data.splitAllocation
    const wallets = data.wallets
    const nextSplit = data.nextSplitRun

    const accountActive = account?.status === 'active'

    const nextDate = nextSplit?.date
        ? new Date(nextSplit.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'Africa/Lagos',
        })
        : '—'

    const fundStatus = nextSplit?.fundStatus ?? 'unavailable'

    return (
        <section className="hidden lg:grid grid-cols-[minmax(0,1.46fr)_repeat(3,minmax(0,1fr))] gap-3 xl:gap-5 px-5 xl:px-9 py-5 text-charcoal">

            {/* Salary account */}
            <article className="min-w-0 flex flex-col justify-center">

                <h2 className="text-base">
                    Salary Account Balance
                </h2>

                <div className="mt-3 flex items-center gap-3">

                    <p className="text-[clamp(30px,3.3vw,48px)] font-bold leading-tight wrap-break-word">
                        {showBalance
                            ? formatMoney(account?.balance, currency)
                            : '••••••'}
                    </p>

                    <button
                        type="button"
                        onClick={() => setShowBalance(value => !value)}
                        aria-label={
                            showBalance
                                ? 'Hide salary balance'
                                : 'Show salary balance'
                        }
                        className="shrink-0"
                    >
                        {showBalance
                            ? <Eye size={30} strokeWidth={1.5} />
                            : <EyeOff size={30} strokeWidth={1.5} />}
                    </button>

                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">

                    <span className="text-dashboard-muted">
                        {accountActive
                            ? `${account.maskedAccountNumber ?? '—'} ${account.accountName ?? ''}`
                            : 'Account not yet issued'}
                    </span>

                    <Link
                        to={
                            accountActive ||
                            data.onboarding?.progress?.kycCompleted
                                ? '/salary'
                                : '/kyc'
                        }
                        className="text-[#0876b9] underline"
                    >
                        {accountActive ||
                        data.onboarding?.progress?.kycCompleted
                            ? 'View Account Details'
                            : 'Complete KYC'}
                    </Link>

                </div>

            </article>

            {/* Split allocation */}
            <MetricCard
                title="Split Allocation"
                value={formatMoney(allocation?.amount, currency)}
                path="/split-rules"
            >

                <span>
                    {allocation?.activeRules > 0
                        ? `${allocation.activeRules} Split running`
                        : 'No set rule'}
                </span>

                <span className="flex items-center gap-1 text-green-700">
                    {data.income && <ArrowUp size={14} />}

                    {data.income
                        ? `${allocation?.percentOfSalary ?? 0}% of Salary`
                        : '—'}
                </span>

            </MetricCard>

            {/* Wallet total */}
            <MetricCard
                title="Total in Wallets"
                value={formatMoney(wallets?.total, currency)}
                path="/wallets"
            >

                <span>
                    {wallets?.activeCount > 0
                        ? `${wallets.activeCount} Active wallets`
                        : 'Active wallets'}
                </span>

                <span className="text-charcoal">
                    {wallets?.activeCount > 0
                        ? `${wallets.withTargetCount ?? 0} Target wallets`
                        : 'No wallet created'}
                </span>

            </MetricCard>

            {/* Next split */}
            <MetricCard
                title="Expected Next Split Run"
                value={nextDate}
                path="/split-rules"
            >

                <span>Fund Status:</span>

                <span className={`rounded-full px-2 py-1 text-xs capitalize ${
                    fundStatus === 'available'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-red-50 text-red-700'
                }`}>
                    {fundStatus.replaceAll('_', ' ')}
                </span>

            </MetricCard>

        </section>
    )
}