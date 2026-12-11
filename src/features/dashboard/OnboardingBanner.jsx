import { nextSetupStep } from '../setup.js'
import { Link } from 'react-router-dom'
import {
    ContactRound,
    ArrowRight,
} from 'lucide-react'

export default function OnboardingBanner({ onboarding }) {
    const kycCompleted =
        onboarding?.progress?.kycCompleted

    const next = nextSetupStep(onboarding)

    if (!next) {
        return null
    }

    return (
        <section className="my-5 lg:mx-9 lg:px-7 lg:py-4 lg:border-b lg:border-navigation-border">

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#91cefa] bg-linear-to-r from-white to-[#f2f9fd] p-5">

                <div className="flex items-center gap-4">

                    <div className="shrink-0 flex items-center justify-center size-12 rounded-xl bg-primary-light text-[#0876b9]">
                        <ContactRound size={30} />
                    </div>

                    <div>

                        <h2 className="text-sm font-semibold text-primary-dark">
                            <Link to="/setup" className="underline underline-offset-4">View onboarding checklist</Link>
                        </h2>

                        <p className="mt-1 text-sm text-charcoal">
                            {kycCompleted
                                ? 'Finish setting up your account to automate your salary allocations.'
                                : 'Verify your account to unlock splitting and get a dedicated account number'}
                        </p>

                    </div>

                </div>

                <Link
                    to={next[0]}
                    className="flex items-center justify-center gap-2 min-h-[60px] px-5 rounded-xl bg-primary text-primary-dark text-sm font-medium"
                >
                    {next[1]}
                    <ArrowRight size={18} />
                </Link>

            </div>

        </section>
    )
}