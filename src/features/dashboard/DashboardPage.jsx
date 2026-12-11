import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
    useQuery,
    useMutation,
} from '@tanstack/react-query'

import {
    Eye,
    EyeOff,
    Wallet,
    Users,
    ChartPie,
    History,
} from 'lucide-react'

import {
    getDashboardSummary,
    getDashboardWallets,
    getDashboardNotifications,
    exportTransactions,
} from './dashboardService'

import DashboardWelcome from './DashboardWelcome'
import FinancialMetrics from './FinancialMetrics'
import CashFlowChart from './CashFlowChart'
import SalaryPartition from './SalaryPartition'
import RecentActivity from './RecentActivity'
import DashboardWallets from './DashboardWallets'
import OnboardingBanner from './OnboardingBanner'

import Button from '../../components/ui/Button'
import formatMoney from '../../utils/formatMoney'
import getApiError from '../../utils/getApiError'

const quickActions = [
    {
        label: 'Wallets',
        path: '/wallets',
        icon: Wallet,
    },
    {
        label: 'Beneficiaries',
        path: '/beneficiaries',
        icon: Users,
    },
    {
        label: 'Split Rules',
        path: '/split-rules',
        icon: ChartPie,
    },
    {
        label: 'History',
        path: '/transactions',
        icon: History,
    },
]

export default function DashboardPage() {
    const [showBalance, setShowBalance] = useState(true)

    const dashboardQuery = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: getDashboardSummary,
    })

    const walletsQuery = useQuery({
        queryKey: ['dashboard', 'wallets'],
        queryFn: getDashboardWallets,
    })

    const notificationsQuery = useQuery({
        queryKey: ['dashboard', 'notifications'],
        queryFn: getDashboardNotifications,
    })

    const exportMutation = useMutation({
        mutationFn: exportTransactions,
    })

    if (dashboardQuery.isPending) {
        return (
            <div
                role="status"
                className="p-5 space-y-5 animate-pulse"
            >

                <span className="sr-only">
                    Loading dashboard
                </span>

                <div className="h-64 rounded-2xl bg-gray-200" />

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

                    {[1, 2, 3, 4].map(item => (
                        <div
                            key={item}
                            className="h-32 rounded-2xl bg-gray-200"
                        />
                    ))}

                </div>

                <div className="h-80 rounded-2xl bg-gray-200" />

            </div>
        )
    }

    if (dashboardQuery.isError) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center p-5">

                <div className="max-w-sm text-center">

                    <h1 className="text-xl font-semibold">
                        Unable to load dashboard
                    </h1>

                    <p className="mt-3 mb-5 text-sm text-text-secondary">
                        {getApiError(dashboardQuery.error)}
                    </p>

                    <Button onClick={() => dashboardQuery.refetch()}>
                        Try again
                    </Button>

                </div>

            </div>
        )
    }

    const data = dashboardQuery.data

    const account = data.salaryAccount
    const currency = account?.currency ?? 'NGN'

    const kycCompleted =
        data.onboarding?.progress?.kycCompleted

    const latestNotification =
        notificationsQuery.data?.data?.[0]

    const unreadCount =
        notificationsQuery.data?.unreadCount
        ?? data.unreadNotifications
        ?? 0

    return (
        <div className="text-charcoal lg:bg-[#f8fafb] lg:pb-5">

            {/* Desktop welcome banner */}
            <DashboardWelcome
                firstName={data.firstName}
                notification={
                    notificationsQuery.isError
                        ? 'Unable to load notifications.'
                        : notificationsQuery.isPending
                            ? 'Loading notifications...'
                            : latestNotification?.message
                }
                unreadCount={unreadCount}
                onExport={() => exportMutation.mutate()}
                isExporting={exportMutation.isPending}
            />

            {exportMutation.isError && (
                <p
                    role="alert"
                    className="mx-5 mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                >
                    {getApiError(exportMutation.error)}
                </p>
            )}

            {/* Desktop onboarding */}
            <div className="hidden lg:block">

                <OnboardingBanner
                    onboarding={data.onboarding}
                />

            </div>

            {/* Desktop financial metrics */}
            <FinancialMetrics data={data} />

            {/* Mobile dashboard */}
            <section className="lg:hidden space-y-5">

                <div>

                    <h1 className="text-2xl font-semibold">
                        Hello, {data.firstName}!
                    </h1>

                    <p className="mt-1 text-sm text-dashboard-muted">
                        Welcome to PaySplit
                    </p>

                </div>

                <article className="rounded-[20px] bg-linear-to-br from-black to-[#0f324a] p-5 text-white">

                    <p className="text-sm text-gray-300">
                        Salary Account Balance
                    </p>

                    <div className="mt-3 flex items-center gap-3">

                        <p className="text-[32px] font-semibold wrap-break-word">
                            {showBalance
                                ? formatMoney(account?.balance, currency)
                                : '••••••'}
                        </p>

                        <button
                            type="button"
                            aria-label={
                                showBalance
                                    ? 'Hide balance'
                                    : 'Show balance'
                            }
                            onClick={() =>
                                setShowBalance(value => !value)
                            }
                        >
                            {showBalance
                                ? <Eye size={22} />
                                : <EyeOff size={22} />}
                        </button>

                    </div>

                    <Link
                        to={kycCompleted ? '/salary' : '/kyc'}
                        className="mt-5 inline-block text-sm text-[#a8d8fa] underline"
                    >
                        {kycCompleted
                            ? 'View Account Details'
                            : 'Complete KYC'}
                    </Link>

                </article>

                <div className="grid grid-cols-2 gap-3">

                    <Link
                        to="/split-rules"
                        className="rounded-[20px] bg-primary-light p-4"
                    >

                        <p className="text-sm">
                            Split Allocation
                        </p>

                        <p className="mt-3 text-xl font-semibold wrap-break-word">
                            {formatMoney(
                                data.splitAllocation?.amount,
                                currency
                            )}
                        </p>

                    </Link>

                    <Link
                        to="/wallets"
                        className="rounded-[20px] bg-primary-light p-4"
                    >

                        <p className="text-sm">
                            Total in Wallets
                        </p>

                        <p className="mt-3 text-xl font-semibold wrap-break-word">
                            {formatMoney(
                                data.wallets?.total,
                                currency
                            )}
                        </p>

                    </Link>

                </div>

                <div className="grid grid-cols-4 gap-2">

                    {quickActions.map(action => {
                        const Icon = action.icon

                        return (
                            <Link
                                key={action.path}
                                to={action.path}
                                className="flex flex-col items-center gap-2 text-center"
                            >

                                <div className="size-12 flex items-center justify-center rounded-xl bg-primary-light text-primary-dark">
                                    <Icon size={22} />
                                </div>

                                <span className="text-xs">
                                    {action.label}
                                </span>

                            </Link>
                        )
                    })}

                </div>

                <OnboardingBanner
                    onboarding={data.onboarding}
                />

            </section>

            {/* Dashboard financial panels */}
            <div className="mt-5 lg:mt-0 lg:mx-5 rounded-[32px] lg:border lg:border-navigation-border lg:bg-white lg:p-4 space-y-4">

                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.22fr)_minmax(0,1fr)] gap-4">

                    <CashFlowChart />

                    <SalaryPartition
                        partition={data.partition}
                        currency={currency}
                    />

                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.22fr)_minmax(0,1fr)] gap-4">

                    <RecentActivity />

                    <DashboardWallets
                        query={walletsQuery}
                    />

                </div>

            </div>

        </div>
    )
}