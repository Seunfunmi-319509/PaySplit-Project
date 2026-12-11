import { useEffect, useRef, useState } from 'react'

import { Link } from 'react-router-dom'

import {
    BriefcaseBusiness,
    Wallet,
    Users,
    ChartPie,
} from 'lucide-react'

import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import { updateIncome } from './salaryService'

import moneyToMinorUnits from '../../utils/moneyToMinorUnits'
import getApiError from '../../utils/getApiError'
import Button from '../../components/ui/Button'

const stages = [
    {
        title: 'Income',
        description: 'Salary Info',
        icon: BriefcaseBusiness,
    },
    {
        title: 'Wallets',
        description: 'Savings Pocket',
        icon: Wallet,
    },
    {
        title: 'Recipients',
        description: 'Beneficiary',
        icon: Users,
    },
    {
        title: 'Rules',
        description: 'Split Strategy',
        icon: ChartPie,
    },
]

const inputClass =
    'w-full min-h-[60px] rounded-xl border border-[#d0d5dd] bg-white px-[14px] py-3 text-base'

function ordinal(day) {
    if (day >= 11 && day <= 13) {
        return `${day}th`
    }

    return `${day}${
        day % 10 === 1
            ? 'st'
            : day % 10 === 2
                ? 'nd'
                : day % 10 === 3
                    ? 'rd'
                    : 'th'
    }`
}

export default function IncomeSetup({ income, onClose }) {
    const heading = useRef(null)
    useEffect(() => { heading.current?.focus() }, [])
    const queryClient = useQueryClient()

    const [employer, setEmployer] = useState(
        income?.employerName ?? ''
    )

    const [amount, setAmount] = useState(
        income?.monthlyAmount != null
            ? String(income.monthlyAmount / 100)
            : ''
    )

    const [payday, setPayday] = useState(
        income?.paydayDay ?? ''
    )

    const [error, setError] = useState('')
    const [saved, setSaved] = useState(false)

    const mutation = useMutation({
        mutationFn: updateIncome,

        onSuccess: async () => {

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['income'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['setup'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['split-rules'],
                }),
            ])

            setSaved(true)
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    function handleSubmit(event) {
        event.preventDefault()
        setError('')

        try {

            const monthlyAmount =
                moneyToMinorUnits(amount)

            if (monthlyAmount <= 0) {
                throw new Error('Salary must be greater than zero.')
            }

            if (!employer.trim()) {
                throw new Error('Please enter your employer.')
            }

            if (
                !Number.isInteger(Number(payday)) ||
                Number(payday) < 1 ||
                Number(payday) > 31
            ) {
                throw new Error('Please select a valid payday.')
            }

            mutation.mutate({
                employerName: employer.trim(),
                monthlyAmount,
                paydayDay: Number(payday),
            })

        } catch (validationError) {
            setError(validationError.message)
        }
    }

    return (
        <section className="w-full max-w-[680px] mx-auto rounded-[20px] border border-navigation-border bg-white overflow-hidden shadow-xl">

            <header className="bg-linear-to-b from-[#eeeeee] to-white px-6 pt-10 pb-5 text-center">

                <h1 tabIndex={-1} ref={heading} className="text-2xl font-semibold">
                    Configure your Salary Partitions
                </h1>

                <p className="mt-1 text-sm text-text-secondary">
                    Complete your setup to activate automated payroll distribution.
                </p>

            </header>

            <div className="grid grid-cols-2 min-[430px]:grid-cols-4 gap-2 px-4 sm:px-12 py-3">

                {stages.map((stage, index) => {

                    const Icon = stage.icon

                    return (
                        <div
                            key={stage.title}
                            className="flex flex-col items-center text-center gap-2"
                        >

                            <div className={`size-12 rounded-xl flex items-center justify-center ${
                                index === 0
                                    ? 'bg-[#ccecff] text-[#0876b9]'
                                    : 'border border-gray-200 text-gray-400'
                            }`}>

                                <Icon size={22} />

                            </div>

                            <p className="text-sm">
                                {stage.title}
                            </p>

                            <p className="text-[11px] text-text-muted">
                                {stage.description}
                            </p>

                        </div>
                    )
                })}

            </div>

            {saved ? (

                <div className="p-6 space-y-5 text-center">

                    <div
                        role="status"
                        className="rounded-xl bg-green-50 p-4 text-green-700"
                    >
                        Salary information saved successfully.
                    </div>

                    <Link
                        to="/wallets"
                        className="block rounded-xl bg-primary py-4 text-primary-dark font-medium"
                    >
                        Continue to wallets
                    </Link>

                    <button
                        type="button"
                        onClick={onClose}
                        className="text-sm text-[#0876b9]"
                    >
                        Finish later
                    </button>

                </div>

            ) : (

                <form onSubmit={handleSubmit}>

                    <div className="p-6 space-y-6">

                        <h3 className="font-medium">
                            Salary Income Source
                        </h3>

                        <div>

                            <label
                                htmlFor="employer"
                                className="block mb-2 text-sm text-text-label"
                            >
                                Employer
                            </label>

                            <input
                                id="employer"
                                value={employer}
                                onChange={event =>
                                    setEmployer(event.target.value)
                                }
                                maxLength={120}
                                placeholder="Enter employer name"
                                required
                                className={inputClass}
                            />

                        </div>

                        <div className="grid sm:grid-cols-2 gap-5">

                            <div>

                                <label
                                    htmlFor="monthly-salary"
                                    className="block mb-2 text-sm text-text-label"
                                >
                                    Monthly Salary Amount
                                </label>

                                <div className="relative">

                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">
                                        ₦
                                    </span>

                                    <input
                                        id="monthly-salary"
                                        inputMode="decimal"
                                        value={amount}
                                        onChange={event =>
                                            setAmount(event.target.value)
                                        }
                                        placeholder="850,000"
                                        required
                                        className={`${inputClass} pl-9`}
                                    />

                                </div>

                            </div>

                            <div>

                                <label
                                    htmlFor="payday"
                                    className="block mb-2 text-sm text-text-label"
                                >
                                    Expected Payday Day of Month
                                </label>

                                <select
                                    id="payday"
                                    value={payday}
                                    onChange={event =>
                                        setPayday(event.target.value)
                                    }
                                    required
                                    className={inputClass}
                                >

                                    <option value="">
                                        Select day
                                    </option>

                                    {Array.from(
                                        { length: 31 },
                                        (_, index) => index + 1
                                    ).map(day => (

                                        <option
                                            key={day}
                                            value={day}
                                        >
                                            {ordinal(day)}
                                        </option>

                                    ))}

                                </select>

                            </div>

                        </div>

                        <p className="text-xs leading-5 text-text-secondary">
                            Your payday is an estimate. Salary splitting
                            depends on confirmed available funds.
                        </p>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                            >
                                {error}
                            </p>
                        )}

                    </div>

                    <footer className="grid grid-cols-2 gap-3 border-t border-navigation-border p-6">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={mutation.isPending}
                            className="min-h-[60px] rounded-xl border border-[#d0d5dd] text-text-secondary"
                        >
                            Cancel
                        </button>

                        <Button
                            type="submit"
                            isLoading={mutation.isPending}
                            className="min-h-[60px]"
                        >
                            Save salary
                        </Button>

                    </footer>

                </form>

            )}

        </section>
    )
}