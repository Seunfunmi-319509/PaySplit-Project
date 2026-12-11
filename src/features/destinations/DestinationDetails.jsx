import { canUseFunds } from '../setup.js'
import { getDashboardSummary } from '../dashboard/dashboardService'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'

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
import TransactionDetails from '../transactions/TransactionDetails'
import TransactionStatus from '../transactions/TransactionStatus'

function formatDate(value) {
    return value
        ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos' })
        : '—'
}

function groupByMonth(items) {
    const groups = []
    for (const item of items) {
        const key = item.createdAt
            ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' })
            : 'Undated'
        const last = groups[groups.length - 1]
        if (last?.key === key) last.items.push(item)
        else groups.push({ key, items: [item] })
    }
    return groups
}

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
    const [selectedTransaction, setSelectedTransaction] = useState(null)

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

    const totalAllocated = item?.totalAllocated ?? item?.totalAllocatedAmount ?? null
    const movedBack = item?.totalMovedBack ?? item?.totalMoved ?? null
    const pending = item?.pendingAmount ?? item?.pendingBalance ?? 0
    const linkedRule = item?.linkedRule ?? item?.splitRule ?? item?.rule ?? null
    const targetPercent = item?.targetAmount > 0
        ? Math.min(100, Math.round(((item.availableBalance ?? item.balance ?? 0) / item.targetAmount) * 100))
        : 0
    const ruleLink = `/split-rules?new=1&destinationType=${isWallet ? 'wallet' : 'beneficiary'}&destinationId=${id}`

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
        <>
        <Modal
            title={item?.name ?? item?.accountName ?? (isWallet ? 'Wallet Details' : 'Beneficiary Details')}
            onClose={onClose}
            busy={busy}
            variant="page"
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

                <div className="dest-detail space-y-5">

                    {/* Summary cards (PRD FR-10 / FR-13; Figma Wallet / Beneficiary - Details) */}
                    <div className="dest-detail-cards" role="list" aria-label="Summary" tabIndex={0}>
                        {isWallet ? (
                            <>
                                <div role="listitem" className="dest-detail-card is-primary">
                                    <p>Available Balance</p>
                                    <strong>{formatMoney(item.availableBalance ?? item.balance)}</strong>
                                    <span>{item.category?.name ?? item.categoryName ?? 'Available in Wallet'}</span>
                                </div>
                                {item.targetAmount > 0 && (
                                    <div role="listitem" className="dest-detail-card">
                                        <p>Target</p>
                                        <strong>{formatMoney(item.targetAmount)}</strong>
                                        <div
                                            className="dest-detail-progress"
                                            role="progressbar"
                                            aria-label="Target progress"
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={targetPercent}
                                        >
                                            <i style={{ width: `${targetPercent}%` }} />
                                        </div>
                                        <span>{targetPercent}% reached · targets don’t lock funds</span>
                                    </div>
                                )}
                                {totalAllocated != null && (
                                    <div role="listitem" className="dest-detail-card">
                                        <p>Total Allocated</p>
                                        <strong>{formatMoney(totalAllocated)}</strong>
                                        <span>Received from salary splits</span>
                                    </div>
                                )}
                                {movedBack != null && (
                                    <div role="listitem" className="dest-detail-card">
                                        <p>Moved to Salary Account</p>
                                        <strong>{formatMoney(movedBack)}</strong>
                                        <span>Total moved back</span>
                                    </div>
                                )}
                                {pending > 0 && (
                                    <div role="listitem" className="dest-detail-card">
                                        <p>Pending</p>
                                        <strong>{formatMoney(pending)}</strong>
                                        <span>Not yet available</span>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div role="listitem" className="dest-detail-card is-primary is-wide">
                                <p>Total Allocated</p>
                                <strong>{totalAllocated != null ? formatMoney(totalAllocated) : '—'}</strong>
                                <span>Cumulative Salary Split</span>
                                <dl className="dest-detail-account">
                                    <div>
                                        <dt>Account No</dt>
                                        <dd>
                                            {item.maskedAccountNumber ??
                                                (item.accountNumber ? `******${String(item.accountNumber).slice(-4)}` : '—')}
                                        </dd>
                                    </div>
                                    {(item.category?.name ?? item.categoryName) && (
                                        <div className="justify-self-end"><dt className="sr-only">Category</dt><dd className="dest-detail-chip">{item.category?.name ?? item.categoryName}</dd></div>
                                    )}
                                    <div>
                                        <dt>Bank Name</dt>
                                        <dd>{item.bankName ?? '—'}</dd>
                                    </div>
                                    {item.accountName && (
                                        <div><dt>Account Name</dt><dd>{item.accountName}</dd></div>
                                    )}
                                </dl>
                            </div>
                        )}
                    </div>

                    {!isWallet && (
                        <dl className="dest-detail-facts">
                            <div><dt>Status</dt><dd className="capitalize">{item.status ?? '—'}</dd></div>
                            {item.narration && <div><dt>Narration</dt><dd>{item.narration}</dd></div>}
                            {(item.createdAt || item.dateAdded) && (
                                <div><dt>Date added</dt><dd>{formatDate(item.createdAt ?? item.dateAdded)}</dd></div>
                            )}
                        </dl>
                    )}

                    {/* Linked rule: create when none, reconfigure when one exists (FR-10, FR-13, FR-14) */}
                    <section aria-labelledby="linked-rule-title">
                        <h3 id="linked-rule-title" className="dest-detail-heading">Linked Rule</h3>
                        <div className="dest-detail-rule">
                            {linkedRule ? (
                                <>
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <span className="text-xs text-[#555653]">Allocation Method/Value</span>
                                        {(linkedRule.updatedAt || linkedRule.createdAt) && (
                                            <span className="text-xs italic text-[#6b6b6b]">
                                                Last Modified: {formatDate(linkedRule.updatedAt ?? linkedRule.createdAt)}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xl font-semibold">
                                        {linkedRule.method === 'fixed'
                                            ? formatMoney(linkedRule.value)
                                            : `${linkedRule.value}%`}
                                    </p>
                                    <p className="text-xs text-[#555653]">
                                        {linkedRule.name ? `${linkedRule.name} · ` : ''}Priority {linkedRule.priority ?? '—'} · <span className="capitalize">{linkedRule.status ?? '—'}</span>
                                    </p>
                                </>
                            ) : (
                                <p className="text-sm text-[#555653]">
                                    No split rule yet. Add one so your salary can be allocated here automatically.
                                </p>
                            )}
                            <Link to={ruleLink} className="dest-detail-rule-btn" onClick={onClose}>
                                <RotateCcw size={16} aria-hidden="true" />
                                {linkedRule ? 'Reconfigure Rule' : 'Create Split Rule'}
                            </Link>
                        </div>
                    </section>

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
                                Move to Salary Account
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

                    <section aria-labelledby="recent-activity-title">

                        <div className="flex items-center justify-between gap-3">
                            <h3 id="recent-activity-title" className="dest-detail-heading">
                                {isWallet ? 'Recent Activity' : 'Transfer History'}
                            </h3>
                            <Link to="/transactions" onClick={onClose} className="text-sm font-medium text-[#0876b9]">
                                See all<span className="sr-only"> transactions</span>
                            </Link>
                        </div>

                        {historyQuery.isPending ? (

                            <p role="status" className="text-sm">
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
                                {isWallet ? 'No wallet activity yet.' : 'No transfers yet.'}
                            </p>

                        ) : (

                            <div className="m-history-list !pt-2">
                                {groupByMonth(transactions).map(group => (
                                    <section key={group.key} className="m-history-group !px-0" aria-label={group.key}>
                                        <h4 className="dest-detail-month">{group.key.split(' ')[0]}</h4>
                                        <ul className="grid gap-3">
                                            {group.items.map(transaction => {
                                                const value = transaction.signedAmount ?? transaction.amount
                                                const incoming = transaction.direction === 'in' || (transaction.direction == null && value > 0)
                                                const label = transaction.description ?? transaction.destinationName ?? transaction.reference ?? 'Transaction'
                                                return (
                                                    <li key={transaction.id ?? transaction.reference}>
                                                        <button
                                                            type="button"
                                                            className="flex w-full items-center gap-3 text-left"
                                                            disabled={!transaction.id}
                                                            onClick={() => setSelectedTransaction(transaction.id)}
                                                        >
                                                            <span className="min-w-0 flex-1">
                                                                <span className="block truncate text-sm text-charcoal">{label}</span>
                                                                <span className="block text-xs text-[#6b6b6b]">{formatDate(transaction.createdAt)}</span>
                                                            </span>
                                                            <span className="grid justify-items-end gap-1">
                                                                <span className={`text-sm font-medium ${incoming ? 'text-[#0b7a16]' : 'text-[#b3402f]'}`}>{formatMoney(value)}</span>
                                                                <TransactionStatus status={transaction.status} />
                                                            </span>
                                                            <span className="sr-only">View details and receipt</span>
                                                        </button>
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    </section>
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

        {selectedTransaction && (
            <TransactionDetails
                id={selectedTransaction}
                onClose={() => setSelectedTransaction(null)}
            />
        )}
        </>
    )
}
