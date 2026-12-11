import { Link } from 'react-router-dom'

import {
    CheckCircle2,
    Circle,
    ChevronRight,
} from 'lucide-react'

export default function SetupChecklist({ onboarding }) {
    const checklist = onboarding?.setupChecklist

    const progress = Math.min(
        100,
        Math.max(0, onboarding?.progress?.percent ?? 0)
    )

    const steps = [
        {
            label: 'Verify your email',
            completed: onboarding?.emailVerified,
        },
        {
            label: 'Create your password',
            completed: onboarding?.passwordSet,
        },
        {
            label: 'Complete identity verification',
            completed: onboarding?.progress?.kycCompleted,
            path: '/kyc',
        },
        {
            label: 'Set up your salary',
            completed: checklist?.salaryDateSet,
            path: '/salary',
        },
        {
            label: 'Create a wallet',
            completed: checklist?.hasWallet,
            path: '/wallets',
        },
        {
            label: 'Add a beneficiary',
            completed: checklist?.hasBeneficiary,
            path: '/beneficiaries',
        },
        {
            label: 'Create a split rule',
            completed: checklist?.hasSplitRule,
            path: '/split-rules',
        },
    ]

    return (
        <section className="bg-white border border-gray-200 rounded-2xl p-5 space-y-5">

            <div className="flex items-center justify-between">
                <h2 className="font-semibold">
                    Onboarding progress
                </h2>

                <span className="text-sm font-semibold text-primary-dark">
                    {progress}%
                </span>
            </div>

            <div
                role="progressbar"
                aria-label="Account setup progress"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 bg-gray-100 rounded-full overflow-hidden"
            >
                <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <p className="text-sm text-text-secondary">
                {onboarding?.progress?.setupCompleted ? 'All setup steps completed.' : 'Select any unfinished step to continue.'}
            </p>

            <div className="space-y-2">

                {steps.map(step => {
                    const content = (
                        <>
                            {step.completed
                                ? <CheckCircle2
                                    size={21}
                                    className="text-green-600 shrink-0"
                                />
                                : <Circle
                                    size={21}
                                    className="text-text-muted shrink-0"
                                />
                            }

                            <span className="flex-1 text-sm">
                                <span className="sr-only">{step.completed ? 'Completed: ' : 'Incomplete: '}</span>
                                {step.label}
                            </span>

                            {!step.completed && step.path && (
                                <ChevronRight size={18} />
                            )}
                        </>
                    )

                    const className =
                        'flex items-center gap-3 p-3 rounded-xl bg-page'

                    return step.path && !step.completed ? (
                        <Link
                            key={step.label}
                            to={step.path}
                            className={`${className} hover:bg-primary-light`}
                        >
                            {content}
                        </Link>
                    ) : (
                        <div
                            key={step.label}
                            className={className}
                        >
                            {content}
                        </div>
                    )
                })}

            </div>

        </section>
    )
}