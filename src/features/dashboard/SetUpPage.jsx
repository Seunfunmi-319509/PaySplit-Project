import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import { getDashboardSummary } from './dashboardService'
import SetupChecklist from './SetupChecklist'
import Button from '../../components/ui/Button'

export default function SetupPage() {
    const query = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: getDashboardSummary,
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

            <SetupChecklist
                onboarding={query.data.onboarding}
            />

        </section>
    )
}