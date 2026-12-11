import { salaryIncome } from '../setup.js'
import { useState } from 'react'

import { Link } from 'react-router-dom'

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import {
    Copy,
    Share2,
    Landmark,
    CalendarDays,
    Pencil,
} from 'lucide-react'

import {
    getSalaryAccount,
    getIncome,
    submitSalaryAccountIdentity,
} from './salaryService'

import IncomeSetup from './IncomeSetup'

import Button from '../../components/ui/Button'
import formatMoney from '../../utils/formatMoney'
import getApiError from '../../utils/getApiError'

export default function SalaryPage() {
    const queryClient = useQueryClient()

    const [editing, setEditing] = useState(false)
    const [copyMessage, setCopyMessage] = useState('')

    const [method, setMethod] = useState('bvn')
    const [idNumber, setIdNumber] = useState('')

    const accountQuery = useQuery({
        queryKey: ['salary-account'],
        queryFn: getSalaryAccount,
    })

    const incomeQuery = useQuery({
        queryKey: ['income'],
        queryFn: getIncome,
    })

    const identityMutation = useMutation({
        mutationFn: submitSalaryAccountIdentity,

        onSuccess: async () => {
            setIdNumber('')

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['salary-account'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
            ])
        },
    })

    const account =
        accountQuery.data?.salaryAccount ??
        accountQuery.data

    const income = salaryIncome(incomeQuery.data)

    const accountActive =
        account?.status === 'active'

    const identityRequired =
        account?.actionRequired === 'add_bvn_or_nin'

    async function copyAccountNumber() {
        try {

            await navigator.clipboard.writeText(
                account.accountNumber
            )

            setCopyMessage('Account number copied.')

        } catch {

            setCopyMessage(
                'Unable to copy. Please copy the number manually.'
            )
        }
    }

    // PRD FR-07: share the full details with an employer or payroll team.
    async function shareAccountDetails() {
        const details = [
            `Account name: ${account.accountName ?? '—'}`,
            `Account number: ${account.accountNumber}`,
            `Bank: ${account.bankName ?? '—'}`,
        ].join('\n')

        try {
            if (navigator.share) {
                await navigator.share({ title: 'My salary account details', text: details })
                setCopyMessage('')
            } else {
                await navigator.clipboard.writeText(details)
                setCopyMessage('Account details copied. Paste them into a message to your payroll team.')
            }
        } catch (shareError) {
            if (shareError?.name !== 'AbortError') {
                setCopyMessage('Unable to share. Please copy the details manually.')
            }
        }
    }

    if (
        accountQuery.isPending ||
        incomeQuery.isPending
    ) {
        return (
            <p role="status" className="p-9">
                Loading salary information...
            </p>
        )
    }

    if (
        accountQuery.isError ||
        incomeQuery.isError
    ) {
        return (
            <div className="max-w-md mx-auto p-6 space-y-4">

                <p>Unable to load salary information.</p>

                <Button onClick={() => {
                    accountQuery.refetch()
                    incomeQuery.refetch()
                }}>
                    Try again
                </Button>

            </div>
        )
    }

    if (editing) {
        return <IncomeSetup income={income} onClose={() => setEditing(false)} />
    }

    return (
        <section className="min-h-[calc(100dvh-63px)] bg-[#fbfdff] lg:p-9 wrap-anywhere space-y-6">

            <header>

                <h1 className="font-display text-2xl">
                    Salary Account
                </h1>

                <div className="mt-2 flex items-center gap-2 text-sm">

                    <Link
                        to="/dashboard"
                        className="text-[#0876b9]"
                    >
                        Dashboard
                    </Link>

                    <span className="text-gray-400">/</span>

                    <span className="text-text-muted">
                        Salary Account
                    </span>

                </div>

            </header>

            <div className="grid lg:grid-cols-2 gap-5">

                {/* Salary account */}
                <article className="rounded-[24px] bg-linear-to-br from-black to-primary-dark text-white p-6">

                    <div className="flex flex-wrap gap-2 items-center justify-between">

                        <h2 className="text-lg">
                            Salary Account Balance
                        </h2>

                        <Landmark size={24} />

                    </div>

                    <p className="mt-5 text-3xl sm:text-4xl font-semibold">
                        {formatMoney(
                            account?.balance,
                            account?.currency ?? 'NGN'
                        )}
                    </p>

                    <p className="mt-3 text-sm capitalize text-gray-300">
                        Account status: {
                            account?.status?.replaceAll('_', ' ')
                            ?? 'Unknown'
                        }
                    </p>

                    {accountActive ? (

                        <div className="mt-6 space-y-4">

                            <div>

                                <p className="text-xs text-gray-300">
                                    Account Name
                                </p>

                                <p className="mt-1">
                                    {account.accountName ?? '—'}
                                </p>

                            </div>

                            <div>

                                <p className="text-xs text-gray-300">
                                    Bank Name
                                </p>

                                <p className="mt-1">
                                    {account.bankName ?? '—'}
                                </p>

                            </div>

                            <div>

                                <p className="text-xs text-gray-300">
                                    Account Number
                                </p>

                                <div className="mt-1 flex flex-wrap items-center gap-3">

                                    <p className="text-xl tracking-wider">
                                        {account.accountNumber ?? '—'}
                                    </p>

                                    {account.accountNumber && (

                                        <button
                                            type="button"
                                            onClick={copyAccountNumber}
                                            aria-label="Copy account number"
                                            className="grid size-10 place-items-center rounded-full"
                                        >
                                            <Copy size={18} aria-hidden="true" />
                                        </button>

                                    )}

                                    {account.accountNumber && (

                                        <button
                                            type="button"
                                            onClick={shareAccountDetails}
                                            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm"
                                        >
                                            <Share2 size={16} aria-hidden="true" />
                                            Share details
                                        </button>

                                    )}

                                </div>

                            </div>

                            <p
                                role="status"
                                className="text-sm text-[#a8d8fa]"
                            >
                                {copyMessage}
                            </p>

                        </div>

                    ) : (

                        <div className="mt-6 space-y-4">

                            <p className="text-sm text-gray-300">
                                Your dedicated salary account is not yet available.
                            </p>

                            {!identityRequired && (

                                <Link
                                    to="/kyc"
                                    className="inline-block rounded-xl bg-white px-5 py-3 text-primary-dark text-sm font-medium"
                                >
                                    View Verification Status
                                </Link>

                            )}

                            <button
                                type="button"
                                onClick={() => accountQuery.refetch()}
                                className="block text-sm text-[#a8d8fa] underline"
                            >
                                Refresh account status
                            </button>

                        </div>

                    )}

                </article>

                {/* Income summary */}
                <article className="rounded-[24px] border border-navigation-border bg-white p-6">

                    <div className="flex flex-wrap gap-2 items-center justify-between">

                        <h2 className="text-lg font-medium">
                            Salary Income Source
                        </h2>

                        <CalendarDays size={24} />

                    </div>

                    {income?.monthlyAmount != null ? (

                        <div className="mt-6 space-y-5">

                            <div>

                                <p className="text-sm text-text-muted">
                                    Employer
                                </p>

                                <p className="mt-1 font-medium">
                                    {income.employerName}
                                </p>

                            </div>

                            <div>

                                <p className="text-sm text-text-muted">
                                    Expected Monthly Salary
                                </p>

                                <p className="mt-1 text-3xl font-semibold">
                                    {formatMoney(income.monthlyAmount)}
                                </p>

                            </div>

                            <div>

                                <p className="text-sm text-text-muted">
                                    Expected Payday
                                </p>

                                <p className="mt-1 font-medium">
                                    Day {income.paydayDay} of each month
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={() => setEditing(true)}
                                className="flex items-center gap-2 text-sm text-[#0876b9]"
                            >
                                <Pencil size={16} />
                                Edit salary information
                            </button>

                        </div>

                    ) : (

                        <div className="mt-6 space-y-5">

                            <p className="text-text-secondary">
                                Configure your expected salary amount
                                and payday to start planning your allocations.
                            </p>

                            <Button onClick={() => setEditing(true)}>
                                Set Up Salary
                            </Button>

                        </div>

                    )}

                </article>

            </div>

            {identityRequired && (

                <form
                    onSubmit={event => {
                        event.preventDefault()

                        identityMutation.mutate({
                            method,
                            idNumber,
                        })
                    }}
                    className="max-w-xl rounded-[24px] border border-navigation-border bg-white p-6 space-y-5"
                >

                    <h2 className="text-lg font-medium">
                        Complete Salary Account Verification
                    </h2>

                    <p className="text-sm text-text-secondary">
                        Additional identity information is required
                        to provision your salary account.
                    </p>

                    <label className="block text-sm">

                        Verification method

                        <select
                            value={method}
                            onChange={event => {
                                setMethod(event.target.value)
                                setIdNumber('')
                            }}
                            className="mt-2 w-full min-h-[60px] rounded-xl border border-gray-300 px-4"
                        >

                            <option value="bvn">BVN</option>
                            <option value="nin">NIN</option>

                        </select>

                    </label>

                    <label className="block text-sm">

                        Identity number

                        <input
                            type="password"
                            inputMode="numeric"
                            autoComplete="off"
                            pattern="[0-9]{11}"
                            maxLength={11}
                            required
                            value={idNumber}
                            onChange={event =>
                                setIdNumber(
                                    event.target.value.replace(/\D/g, '')
                                )
                            }
                            className="mt-2 w-full min-h-[60px] rounded-xl border border-gray-300 px-4"
                        />

                    </label>

                    {identityMutation.isError && (

                        <p role="alert" className="text-sm text-red-700">
                            {getApiError(identityMutation.error)}
                        </p>

                    )}

                    <Button
                        type="submit"
                        isLoading={identityMutation.isPending}
                        disabled={idNumber.length !== 11}
                    >
                        Submit Verification
                    </Button>

                </form>

            )}



        </section>
    )
}