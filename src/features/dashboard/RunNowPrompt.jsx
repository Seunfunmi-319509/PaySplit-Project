import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'

import formatMoney from '../../utils/formatMoney'
import { canUseFunds } from '../setup.js'

// PRD FR-21: offer Run Now when the user has eligible, unallocated salary.
// The action itself is reviewed and confirmed on the Split Rules page.
export default function RunNowPrompt({ data }) {
    const balance = data?.salaryAccount?.balance ?? 0
    const activeRules = data?.splitAllocation?.activeRules ?? 0

    if (!canUseFunds(data) || balance <= 0 || activeRules <= 0) {
        return null
    }

    return (
        <section
            aria-labelledby="run-now-title"
            className="mx-4 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d6edfd] bg-white p-4 lg:mx-9"
        >
            <div className="min-w-0">
                <h2 id="run-now-title" className="text-sm font-semibold text-charcoal">
                    Salary ready to split
                </h2>
                <p className="mt-1 text-sm text-text-secondary">
                    {formatMoney(balance, data.salaryAccount.currency ?? 'NGN')} in your salary account can be split across {activeRules} active rule{activeRules === 1 ? '' : 's'}. You’ll review the allocations before anything moves.
                </p>
            </div>
            <Link
                to="/split-rules#run-now"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-dark"
            >
                <Play size={16} aria-hidden="true" />
                Review and Run Now
            </Link>
        </section>
    )
}
