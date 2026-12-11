import {
    useQuery,
    useMutation,
} from '@tanstack/react-query'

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
import MobileHome from './MobileHome'
import RunNowPrompt from './RunNowPrompt'

import Button from '../../components/ui/Button'
import getApiError from '../../utils/getApiError'

export default function DashboardPage() {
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

            {/* Mobile home (Figma App Design / Homepage) */}
            <MobileHome
                data={data}
                latestNotification={latestNotification?.message}
                unreadCount={unreadCount}
            />

            <RunNowPrompt data={data} />

            {/* Dashboard financial panels */}
            <div className="dashboard-panels mt-5 lg:mt-0 lg:mx-5 rounded-[32px] lg:border lg:border-navigation-border lg:bg-white lg:p-4 space-y-4">

                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.22fr)_minmax(320px,1fr)] gap-4">

                    <CashFlowChart />

                    <SalaryPartition
                        className="max-lg:order-first"
                        partition={data.partition}
                        currency={currency}
                    />

                </div>

                <div className="hidden lg:grid grid-cols-1 lg:grid-cols-[minmax(0,2.22fr)_minmax(320px,1fr)] gap-4">

                    <RecentActivity />

                    <DashboardWallets
                        query={walletsQuery}
                    />

                </div>

            </div>

        </div>
    )
}