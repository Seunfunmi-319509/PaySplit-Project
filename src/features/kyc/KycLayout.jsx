import { Link } from 'react-router-dom'

import {
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ArrowLeft,
    Check,
} from 'lucide-react'

import illustration from '../../assets/figma/kyc-illustration.png'

const steps = [
    'Profile Basics',
    'Identity Verification',
    'Biometrics Liveness',
]

export default function KycLayout({
    step,
    onPrevious,
    children,
    complete = false,
}) {
    return (
        <section className="kyc-flow min-h-[calc(100dvh-63px)] bg-[#fbfdff] text-charcoal lg:pb-5">

            {/* Mobile, Figma App Design / Profile KYC (6146:3131) */}
            <div className="kyc-m-bar lg:hidden">
                {onPrevious ? (
                    <button type="button" className="settings-m-back" onClick={onPrevious} aria-label="Previous step">
                        <ArrowLeft size={20} aria-hidden="true" />
                    </button>
                ) : (
                    <Link to="/dashboard" className="settings-m-back" aria-label="Back to home">
                        <ArrowLeft size={20} aria-hidden="true" />
                    </Link>
                )}
                {!complete && <p className="kyc-m-title" aria-hidden="true">Profile Verification</p>}
            </div>

            {!complete && (
                <ol className="kyc-m-steps lg:hidden" aria-label={`Step ${step + 1} of 3`}>
                    {steps.map((label, index) => (
                        <li
                            key={label}
                            aria-current={index === step ? 'step' : undefined}
                            className={index <= step ? 'is-done' : ''}
                        >
                            <span className="kyc-m-dot" aria-hidden="true">
                                {index <= step && <Check size={12} strokeWidth={3} />}
                            </span>
                            <span className="sr-only">{label}{index < step ? ' (completed)' : index === step ? ' (current)' : ''}</span>
                        </li>
                    ))}
                </ol>
            )}

            <header className="hidden lg:block py-5 lg:px-9">

                <h1 className="font-display text-2xl leading-8">
                    Complete KYC
                </h1>

                <div className="mt-2 flex items-center gap-2 text-sm">

                    <Link
                        to="/dashboard"
                        className="text-[#0876b9] font-medium"
                    >
                        Dashboard
                    </Link>

                    <span className="text-[#bec2cc]">/</span>

                    <span className="text-[#727a90]">
                        Onboarding
                    </span>

                </div>

            </header>

            <div className="lg:mx-5 lg:p-4 lg:pb-5 lg:rounded-[32px] lg:border lg:border-navigation-border bg-white">

                <div className="grid lg:grid-cols-[36%_minmax(0,1fr)] gap-4">

                    {/* Desktop progress panel */}
                    <aside className="hidden lg:flex min-h-[752px] flex-col items-center gap-[50px] rounded-[20px] bg-linear-to-b from-[#eaf6ff] to-transparent p-[10px]">

                        <div className="h-[160px] flex items-center justify-center">

                            <img
                                src={illustration}
                                alt=""
                                width="144"
                                height="144"
                                className="object-contain mix-blend-luminosity"
                            />

                        </div>

                        <ol className="flex flex-col items-center gap-6 w-full">

                            {steps.map((label, index) => (

                                <li
                                    key={label}
                                    aria-current={
                                        index === step
                                            ? 'step'
                                            : undefined
                                    }
                                    className={`flex flex-col items-center gap-2 text-xl ${
                                        index === step
                                            ? 'text-[#0876b9] font-medium'
                                            : index < step
                                                ? 'text-charcoal'
                                                : 'text-gray-500'
                                    }`}
                                >

                                    <CheckCircle2
                                        size={27}
                                        fill={
                                            index <= step
                                                ? 'currentColor'
                                                : 'none'
                                        }
                                        stroke={
                                            index <= step
                                                ? 'white'
                                                : 'currentColor'
                                        }
                                    />

                                    {label}

                                </li>

                            ))}

                        </ol>

                        <p className="max-w-[379px] text-center text-base px-5">
                            We’ll use this information for verification
                            and messages about your account.
                        </p>

                    </aside>

                    {/* Form panel */}
                    <div className="min-w-0 rounded-[24px] lg:border lg:border-navigation-border lg:bg-[#f9f9f9] p-2">

                        <div className="hidden lg:flex flex-wrap items-center justify-between gap-2 px-3 lg:px-5 pt-3 pb-4">

                            <button
                                type="button"
                                disabled={!onPrevious}
                                onClick={onPrevious}
                                className="flex items-center gap-1 disabled:opacity-40"
                            >
                                <ChevronLeft size={18} />
                                Previous
                            </button>

                            <Link
                                to="/dashboard"
                                className="flex items-center gap-1 text-[#0876b9]"
                            >
                                Skip step
                                <ChevronRight size={18} />
                            </Link>

                        </div>

                        {/* Mobile progress indicator */}
                        <div className="hidden">

                            <p className="text-sm text-text-secondary">
                                Step {step + 1} of 3
                            </p>

                            <div className="mt-3 grid grid-cols-3 gap-2">

                                {steps.map((label, index) => (

                                    <div
                                        key={label}
                                        className={`h-1.5 rounded-full ${
                                            index <= step
                                                ? 'bg-primary'
                                                : 'bg-gray-200'
                                        }`}
                                    />

                                ))}

                            </div>

                        </div>

                        <div className="kyc-card min-h-[500px] lg:min-h-[690px] flex flex-col rounded-[20px] border border-navigation-border bg-white p-3 min-[380px]:p-5 lg:p-[clamp(30px,4.86vw,70px)]">

                            {children}

                        </div>

                    </div>

                </div>

            </div>

        </section>
    )
}