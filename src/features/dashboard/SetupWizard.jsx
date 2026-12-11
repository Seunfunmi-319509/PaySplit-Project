import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check } from 'lucide-react'

import IncomeSetup from '../salary/IncomeSetup'
import { setupStages } from '../salary/setupStages'
import { getIncome } from '../salary/salaryService'
import { salaryIncome } from '../setup.js'
import WalletForm from '../wallets/WalletForm'
import BeneficiaryForm from '../beneficiaries/BeneficiaryForm'

// Figma web "Configure your Salary Partitions" (6113:34494, 6148:38951):
// Income → Wallets → Recipients → Rules, with Skip / Go Back / Next.
// Each step uses the existing, API-backed form.

const stepCopy = {
    hasWallet: {
        heading: 'Create Your First Wallet',
        body: 'Wallets are internal savings pockets that receive part of your salary. You can add a target to track progress.',
        action: 'Create Wallet',
    },
    hasBeneficiary: {
        heading: 'Create First Recipient/Beneficiary',
        body: 'Save someone you pay regularly. We confirm the account name with the bank before saving.',
        action: 'Add Beneficiary',
    },
    hasSplitRule: {
        heading: 'Create Your First Split Rule',
        body: 'Choose a destination, a fixed amount or percentage, and a priority. You can review it before activating.',
        action: 'Create Split Rule',
    },
}

export default function SetupWizard({ checklist, onRefresh }) {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const heading = useRef(null)

    const firstOpen = Math.max(0, setupStages.findIndex(stage => !stage.soon && !checklist?.[stage.key]))
    const [step, setStep] = useState(firstOpen === -1 ? 0 : firstOpen)
    const [form, setForm] = useState(null)
    const [notice, setNotice] = useState('')

    const incomeQuery = useQuery({ queryKey: ['income'], queryFn: getIncome })

    useEffect(() => { heading.current?.focus() }, [])

    const stage = setupStages[step]
    const isLast = step === setupStages.length - 1
    const done = key => Boolean(checklist?.[key])

    async function advance(message) {
        setNotice(message ?? '')
        await queryClient.invalidateQueries({ queryKey: ['setup'] })
        await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        onRefresh?.()
        if (isLast) navigate('/dashboard')
        else setStep(step + 1)
    }

    function primaryAction() {
        if (stage.key === 'hasWallet') setForm('wallet')
        if (stage.key === 'hasBeneficiary') setForm('beneficiary')
        if (stage.key === 'hasSplitRule') navigate('/split-rules?new=1')
    }

    return (
        <section className="setup-wizard" aria-labelledby="setup-wizard-title">
            <header className="setup-wizard-head">
                <h1 id="setup-wizard-title" ref={heading} tabIndex={-1}>Configure your Salary Partitions</h1>
                <p>Complete {setupStages.filter(item => !item.soon).length} steps to activate automated payroll distribution.</p>
            </header>

            <ol className="setup-wizard-steps" aria-label="Setup steps">
                {setupStages.map((item, index) => {
                    const Icon = item.icon
                    const state = done(item.key) ? 'done' : index === step ? 'current' : item.soon ? 'soon' : 'todo'
                    return (
                        <li key={item.key} className={`is-${state}`} aria-current={index === step ? 'step' : undefined}>
                            <button type="button" onClick={() => { setStep(index); setNotice('') }}>
                                <span className="setup-wizard-icon" aria-hidden="true">
                                    {state === 'done' ? <Check size={20} strokeWidth={3} /> : <Icon size={20} />}
                                </span>
                                <span className="setup-wizard-label">{item.title}</span>
                                <span className="setup-wizard-sub">{item.soon ? 'Soon' : item.description}</span>
                                <span className="sr-only">{state === 'done' ? ' (done)' : state === 'current' ? ' (current step)' : ''}</span>
                            </button>
                        </li>
                    )
                })}
            </ol>

            <div className="setup-wizard-body">
                {notice && <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}

                {stage.key === 'salaryDateSet' ? (
                    incomeQuery.isPending ? (
                        <p role="status">Loading your salary details…</p>
                    ) : (
                        <IncomeSetup
                            embedded
                            formId="setup-income-form"
                            income={salaryIncome(incomeQuery.data)}
                            onSaved={() => advance('Salary information saved.')}
                        />
                    )
                ) : stage.soon ? (
                    <div className="space-y-3">
                        <h2 className="text-base font-medium">Add a payment method</h2>
                        <p className="text-sm text-text-secondary">
                            Linking a debit card or another bank account isn’t available yet. In this version your
                            salary arrives in the dedicated PaySplit account issued after verification, so you can
                            skip this step.
                        </p>
                        <span className="settings-m-soon !ml-0 inline-block">Soon</span>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <h2 className="text-base font-medium">{stepCopy[stage.key].heading}</h2>
                        <p className="text-sm text-text-secondary">{stepCopy[stage.key].body}</p>
                        {done(stage.key) && (
                            <p className="flex items-center gap-2 text-sm text-green-800">
                                <Check size={16} aria-hidden="true" /> Done. You can add another or continue.
                            </p>
                        )}
                        <button type="button" className="setup-wizard-action" onClick={primaryAction}>
                            {stepCopy[stage.key].action}
                        </button>
                    </div>
                )}
            </div>

            <footer className="setup-wizard-foot">
                {step > 0 ? (
                    <button type="button" className="setup-wizard-secondary" onClick={() => { setStep(step - 1); setNotice('') }}>
                        Go Back
                    </button>
                ) : (
                    <Link to="/dashboard" className="setup-wizard-secondary">Skip</Link>
                )}
                {stage.key === 'salaryDateSet' ? (
                    <button type="submit" form="setup-income-form" className="setup-wizard-primary">
                        Save and Continue
                    </button>
                ) : (
                    <button type="button" className="setup-wizard-primary" onClick={() => (isLast ? navigate('/dashboard') : setStep(step + 1))}>
                        {isLast ? 'Finish' : done(stage.key) || stage.soon ? 'Next' : 'Skip for now'}
                    </button>
                )}
            </footer>

            {form === 'wallet' && (
                <WalletForm onClose={() => setForm(null)} onSaved={() => advance('Wallet created.')} />
            )}
            {form === 'beneficiary' && (
                <BeneficiaryForm onClose={() => setForm(null)} onSaved={() => advance('Beneficiary saved.')} />
            )}
        </section>
    )
}
