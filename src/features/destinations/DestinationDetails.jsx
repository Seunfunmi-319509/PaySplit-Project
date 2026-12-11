import { canUseFunds } from '../setup.js'
import { getDashboardSummary } from '../dashboard/dashboardService'
import { useState } from 'react'

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import {
    getWallet,
    deleteWallet,
    moveWalletFunds,
    getWalletTransactions,
} from '../wallets/walletService'

import {
    getBeneficiary,
    updateBeneficiary,
    deleteBeneficiary,
    getBeneficiaryTransactions,
} from '../beneficiaries/beneficiaryService'

import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'

import formatMoney from '../../utils/formatMoney'
import moneyToMinorUnits from '../../utils/moneyToMinorUnits'
import getApiError from '../../utils/getApiError'

export default function DestinationDetails({
    id,
    type,
    onClose,
    onEdit,
}) {
    const queryClient = useQueryClient()

    const isWallet = type === 'wallet'

    const [confirmDelete, setConfirmDelete] = useState(false)
    const eligibility = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: getDashboardSummary,
        enabled: isWallet,
        refetchOnMount: 'always',
    })
    const eligible = !eligibility.isError && !eligibility.isFetching && canUseFunds(eligibility.data)
    const [reviewAmount, setReviewAmount] = useState(null)
    const [showMove, setShowMove] = useState(false)
    const [amount, setAmount] = useState('')
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const query = useQuery({
        queryKey: [
            isWallet ? 'wallets' : 'beneficiaries',
            id,
        ],

        queryFn: () =>
            isWallet
                ? getWallet(id)
                : getBeneficiary(id),
    })

    const historyQuery = useQuery({
        queryKey: [
            isWallet ? 'wallets' : 'beneficiaries',
            id,
            'transactions',
        ],

        queryFn: () =>
            isWallet
                ? getWalletTransactions(id, {
                    page: 1,
                    limit: 5,
                })
                : getBeneficiaryTransactions(id, {
                    page: 1,
                    limit: 5,
                }),
    })

    const item =
        query.data?.wallet ??
        query.data?.beneficiary ??
        query.data

    const transactions = Array.isArray(historyQuery.data)
        ? historyQuery.data
        : historyQuery.data?.data ?? []

    async function refresh() {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: ['wallets'],
            }),
            queryClient.invalidateQueries({
                queryKey: ['beneficiaries'],
            }),
            queryClient.invalidateQueries({
                queryKey: ['dashboard'],
            }),
            queryClient.invalidateQueries({
                queryKey: ['split-rules'],
            }),
            queryClient.invalidateQueries({
                queryKey: ['transactions'],
            }),
            queryClient.invalidateQueries({
                queryKey: ['salary-account'],
            }),
            queryClient.invalidateQueries({
                queryKey: ['setup'],
            }),
        ])
    }

    const deleteMutation = useMutation({
        mutationFn: () =>
            isWallet
                ? deleteWallet(id)
                : deleteBeneficiary(id),

        onSuccess: async () => {
            await refresh()
            onClose()
        },

        onError: requestError =>
            setError(getApiError(requestError)),
    })

    const moveMutation = useMutation({
        mutationFn: value => moveWalletFunds(id, value),

        onSuccess: async () => {
            await refresh()

            setReviewAmount(null)
            setAmount('')
            setShowMove(false)
            setMessage('Request submitted. Account details refreshed.')
        },

        onError: requestError =>
            setError(getApiError(requestError)),
    })

    const statusMutation = useMutation({
        mutationFn: status =>
            updateBeneficiary(id, { status }),

        onSuccess: async () => {
            await refresh()
            setMessage('Beneficiary status updated.')
        },

        onError: requestError =>
            setError(getApiError(requestError)),
    })

    function handleMove(event) {
        event.preventDefault()
        setError('')
        setMessage('')

        try {
            const value = moneyToMinorUnits(amount)

            if (value <= 0) {
                throw new Error('Enter an amount greater than zero.')
            }

            if (!eligible) throw new Error('Verification and an active salary account are required.')

            if (item.balance == null || value > item.balance) {
                throw new Error('Insufficient wallet balance.')
            }

            if (reviewAmount !== value) {
                setReviewAmount(value)
                return
            }
            moveMutation.mutate(value)

        } catch (validationError) {
            setError(validationError.message)
        }
    }

    const busy =
        deleteMutation.isPending ||
        moveMutation.isPending ||
        statusMutation.isPending

    return (
        <Modal
            title={isWallet ? 'Wallet Details' : 'Beneficiary Details'}
            onClose={onClose}
            busy={busy}
        >

            {query.isPending ? (

                <p role="status">Loading details...</p>

            ) : query.isError ? (

                <div className="space-y-4">

                    <p role="alert">
                        {getApiError(query.error)}
                    </p>

                    <Button onClick={() => query.refetch()}>
                        Try Again
                    </Button>

                </div>

            ) : (

                <div className="space-y-5">

                    <div className="rounded-[20px] bg-primary-light p-5">

                        <h3 className="font-medium">
                            {isWallet
                                ? item.name
                                : item.accountName}
                        </h3>

                        <p className="mt-1 text-sm text-text-secondary">
                            {item.category?.name ?? item.categoryName}
                        </p>

                        {isWallet ? (

                            <>

                                <p className="mt-5 text-xs">
                                    Current Balance
                                </p>

                                <p className="mt-1 text-3xl font-semibold">
                                    {formatMoney(item.balance)}
                                </p>

                                <p className="mt-3 text-sm">
                                    Target: {
                                        item.targetAmount
                                            ? formatMoney(item.targetAmount)
                                            : 'Not configured'
                                    }
                                </p>

                            </>

                        ) : (

                            <div className="mt-4 space-y-2 text-sm">

                                <p>{item.bankName}</p>

                                <p>
                                    {item.maskedAccountNumber ??
                                        (item.accountNumber
                                            ? `******${String(item.accountNumber).slice(-4)}`
                                            : '—')}
                                </p>

                                <p className="capitalize">
                                    Status: {item.status}
                                </p>

                            </div>

                        )}

                    </div>

                    <div className="grid grid-cols-2 gap-3">

                        <Button
                            variant="outline"
                            disabled={busy}
                            onClick={() => onEdit(item)}
                        >
                            Edit
                        </Button>

                        {isWallet ? (

                            <Button
                                variant="secondary"
                                disabled={busy || !eligible || !(item.balance > 0)}
                                onClick={() => {
                                    setReviewAmount(null)
                                    setShowMove(!showMove)
                                    setConfirmDelete(false)
                                    setError('')
                                }}
                            >
                                Move to salary account
                            </Button>

                        ) : (

                            <Button
                                variant="secondary"
                                disabled={busy}
                                onClick={() => {
                                    setError('')
                                    statusMutation.mutate(
                                        item.status === 'active'
                                            ? 'paused'
                                            : 'active'
                                    )
                                }}
                            >
                                {item.status === 'active'
                                    ? 'Pause'
                                    : 'Activate'}
                            </Button>

                        )}

                    </div>

                    {isWallet && !eligible && (
                        <p role="status" className="text-sm text-text-secondary">
                            {eligibility.isFetching ? 'Checking transfer eligibility…' : eligibility.isError
                                ? 'Unable to check transfer eligibility.'
                                : 'Moving funds requires completed verification and an active salary account.'}
                            {eligibility.isError && <button className="ml-2 underline" onClick={() => eligibility.refetch()}>Retry</button>}
                        </p>
                    )}

                    {showMove && (

                        <form
                            onSubmit={handleMove}
                            className="rounded-xl border border-gray-200 p-4 space-y-4"
                        >

                            <p className="text-sm font-medium">
                                Move funds to salary account
                            </p>

                            <label className="block text-sm">

                                Amount

                                <input
                                    value={amount}
                                    disabled={moveMutation.isPending}
                                    onChange={event => {
                                        setReviewAmount(null)
                                        setAmount(event.target.value)
                                    }}
                                    inputMode="decimal"
                                    required
                                    placeholder="₦0.00"
                                    className="mt-2 w-full rounded-xl border border-gray-300 p-3"
                                />

                            </label>

                            {reviewAmount != null && (
                                <p role="status" className="rounded-xl bg-primary-light p-3 text-sm">
                                    Move {formatMoney(reviewAmount)} from {item.name} to your salary account?
                                    <span className="mt-1 block">
                                        {item.moveFee == null ? 'Fee information unavailable.' : 'Fee: ' + formatMoney(item.moveFee)}
                                    </span>
                                </p>
                            )}
                            <Button
                                type="submit"
                                disabled={!eligible}
                                isLoading={moveMutation.isPending}
                            >
                                {reviewAmount == null ? 'Review transfer' : 'Confirm transfer'}
                            </Button>

                        </form>

                    )}

                    <section>

                        <h3 className="font-medium mb-3">
                            Recent Transactions
                        </h3>

                        {historyQuery.isPending ? (

                            <p className="text-sm">
                                Loading transactions...
                            </p>

                        ) : historyQuery.isError ? (

                            <button
                                type="button"
                                onClick={() => historyQuery.refetch()}
                                className="text-sm text-red-700"
                            >
                                Unable to load history. Retry
                            </button>

                        ) : transactions.length === 0 ? (

                            <p className="rounded-xl bg-gray-50 p-5 text-center text-sm text-text-secondary">
                                No transactions yet.
                            </p>

                        ) : (

                            <div className="divide-y divide-gray-200">

                                {transactions.map(transaction => (

                                    <div
                                        key={transaction.id ?? transaction.reference}
                                        className="flex justify-between gap-3 py-3 text-sm"
                                    >

                                        <div>

                                            <p>
                                                {transaction.description ??
                                                    transaction.reference ??
                                                    'Transaction'}
                                            </p>

                                            <p className="mt-1 text-xs capitalize text-text-muted">
                                                {transaction.status}
                                            </p>

                                        </div>

                                        <p className="font-medium">
                                            {formatMoney(
                                                transaction.amount ??
                                                transaction.signedAmount
                                            )}
                                        </p>

                                    </div>

                                ))}

                            </div>

                        )}

                    </section>

                    {message && (
                        <p
                            role="status"
                            className="rounded-xl bg-green-50 p-3 text-sm text-green-800"
                        >
                            {message}
                        </p>
                    )}

                    {error && (
                        <p
                            role="alert"
                            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    {confirmDelete ? (

                        <div className="rounded-xl bg-red-50 p-4 space-y-3">

                            <p className="text-sm text-red-800">
                                Delete this {type}? Its associated split
                                rule may also be deleted. This action
                                cannot be undone.
                            </p>

                            <div className="flex gap-3">

                                <Button
                                    variant="outline"
                                    disabled={busy}
                                    onClick={() => setConfirmDelete(false)}
                                >
                                    Cancel
                                </Button>

                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => {
                                        setError('')
                                        deleteMutation.mutate()
                                    }}
                                    className="w-full rounded-xl bg-red-700 px-4 py-3 text-sm text-white disabled:opacity-50"
                                >
                                    {deleteMutation.isPending
                                        ? 'Deleting...'
                                        : 'Confirm Delete'}
                                </button>

                            </div>

                        </div>

                    ) : (

                        <button
                            type="button"
                            disabled={busy || (isWallet && item.balance !== 0)}
                            onClick={() => {
                                setConfirmDelete(true)
                                setShowMove(false)
                            }}
                            className="text-sm text-red-700 disabled:opacity-40"
                        >
                            Delete {isWallet ? 'Wallet' : 'Beneficiary'}
                        </button>

                    )}

                    {isWallet && item.balance > 0 && (
                        <p className="text-xs text-text-muted">
                            A wallet must be empty before it can be deleted.
                        </p>
                    )}

                </div>

            )}

        </Modal>
    )
}