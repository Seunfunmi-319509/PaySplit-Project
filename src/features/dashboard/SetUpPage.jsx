import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import { getDashboardSummary, getSetupProgress } from './dashboardService'
import SetupChecklist from './SetupChecklist'
import SetupWizard from './SetupWizard'
import Button from '../../components/ui/Button'

export default function SetupPage() {
    const query = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: getDashboardSummary,
    })

    const setup = useQuery({
        queryKey: ['setup', 'progress'],
        queryFn: getSetupProgress,
        refetchOnMount: 'always',
    })

    if (query.isPending) {
        return (
            <p role="status" className="p-6">
                Loading your setup progress...
            </p>
        )
    }

    if (query.isError) {
        return (
            <div className="max-w-md mx-auto p-6 space-y-4">

                <p>Unable to load setup progress.</p>

                <Button onClick={() => query.refetch()}>
                    Try again
                </Button>

            </div>
        )
    }

    const base = query.data.onboarding
    const progress = setup.data?.onboarding ?? setup.data?.data ?? setup.data
    const checklist = progress?.setupChecklist ?? progress?.checklist ?? progress
    const onboarding = {
        ...base,
        setupChecklist: checklist?.salaryDateSet != null
            ? { ...base?.setupChecklist, ...checklist }
            : base?.setupChecklist,
    }

    if (onboarding?.progress?.kycCompleted) {
        return (
            <div className="setup-page">
                <SetupWizard
                    checklist={onboarding.setupChecklist}
                    onRefresh={() => setup.refetch()}
                />
            </div>
        )
    }

    return (
        <section className="max-w-3xl mx-auto p-5 lg:py-10 space-y-6">

            <Link
                to="/dashboard"
                className="flex items-center gap-2 text-sm text-[#0876b9]"
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </Link>

            <h1 className="text-2xl font-semibold">
                Complete your setup
            </h1>

            {setup.isError && (
                <p role="alert" className="text-sm text-amber-900">
                    Showing dashboard progress.{' '}
                    <button className="underline" onClick={() => setup.refetch()}>Retry checklist</button>
                </p>
            )}
            <SetupChecklist
                onboarding={onboarding}
            />

        </section>
    )
}