import { canUseFunds } from '../setup.js'
import { getDashboardSummary } from '../dashboard/dashboardService'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCcw, ArrowLeft, Pencil, ArrowLeftRight, ChevronRight, Search } from 'lucide-react'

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

import Button from '../../components/ui/Button'

import formatMoney from '../../utils/formatMoney'
import moneyToMinorUnits from '../../utils/moneyToMinorUnits'
import getApiError from '../../utils/getApiError'
import TransactionDetails from '../transactions/TransactionDetails'
import TransactionStatus from '../transactions/TransactionStatus'

function formatDateTime(value) {
    if (!value) return '—'
    const date = new Date(value)
    const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos' })
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Lagos' }).replace(' ', '')
    return `${day} | ${time}`
}

function formatDate(value) {
    return value
        ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos' })
        : '—'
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
    const headingRef = useRef(null)

    // Details replace the list in place: move focus to the page heading (WCAG 2.4.3).
    useEffect(() => {
        headingRef.current?.focus()
        window.scrollTo(0, 0)
    }, [])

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

    const [historyFilter, setHistoryFilter] = useState('all')
    const [historySearch, setHistorySearch] = useState('')
    const historyParams = {
        page: 1,
        limit: 10,
        ...(historySearch.trim() ? { search: historySearch.trim() } : {}),
        ...(isWallet ? { filter: historyFilter } : {}),
    }

    const historyQuery = useQuery({
        queryKey: [
            isWallet ? 'wallets' : 'beneficiaries',
            id,
            'transactions',
            historyParams,
        ],

        queryFn: () =>
            isWallet
                ? getWalletTransactions(id, historyParams)
                : getBeneficiaryTransactions(id, historyParams),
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

    const name = item?.name ?? item?.accountName ?? (isWallet ? 'Wallet' : 'Beneficiary')
    const maskedNumber = item?.maskedAccountNumber ??
        (item?.accountNumber ? `******${String(item.accountNumber).slice(-4)}` : '—')

    const summaryCards = item && (isWallet ? (
        <div className="dest-detail-cards" role="list" aria-label="Summary" tabIndex={0}>
            <div role="listitem" className="dest-detail-card is-primary">
                <p>Available Balance</p>
                <strong>{formatMoney(item.availableBalance ?? item.balance)}</strong>
                <span>Available in wallet</span>
            </div>
            {totalAllocated != null && (
                <div role="listitem" className="dest-detail-card is-primary">
                    <p>Total Allocated</p>
                    <strong>{formatMoney(totalAllocated)}</strong>
                    <span>Cumulative salary split</span>
                </div>
            )}
            {movedBack != null && (
                <div role="listitem" className="dest-detail-card is-primary">
                    <p>Total Moved back</p>
                    <strong>{formatMoney(movedBack)}</strong>
                    <span>Transferred to salary account</span>
                </div>
            )}
            {pending > 0 && (
                <div role="listitem" className="dest-detail-card">
                    <p>Pending</p>
                    <strong>{formatMoney(pending)}</strong>
                    <span>Not yet available</span>
                </div>
            )}
            <div role="listitem" className="dest-detail-card is-primary">
                <p>Goal Progress Target</p>
                {item.targetAmount > 0 ? (
                    <>
                        <span className="flex justify-between"><span>Target: {formatMoney(item.targetAmount)}</span><b className="text-charcoal">{targetPercent}%</b></span>
                        <div className="dest-detail-progress" role="progressbar" aria-label="Target progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={targetPercent}>
                            <i style={{ width: `${targetPercent}%` }} />
                        </div>
                        <span>Targets track progress only; they don’t lock funds.</span>
                    </>
                ) : (
                    <span>No target set. Edit the wallet to add one.</span>
                )}
            </div>
        </div>
    ) : (
        <div className="dest-detail-card is-primary is-wide">
            <p>Total Allocated</p>
            <strong>{totalAllocated != null ? formatMoney(totalAllocated) : '—'}</strong>
            <span>Cumulative salary split</span>
        </div>
    ))

    const linkedRuleCard = (
        <section aria-labelledby="linked-rule-title">
            <h3 id="linked-rule-title" className="dest-detail-heading">Linked Rule</h3>
            <div className={`dest-detail-rule ${isWallet ? 'is-row' : ''}`}>
                <div className="min-w-0">
                    {linkedRule ? (
                        <>
                            <span className="text-xs text-[#555653]">Allocation Method &amp; Value</span>
                            <p className="text-xl font-semibold">
                                {linkedRule.method === 'fixed' ? formatMoney(linkedRule.value) : `${linkedRule.value}%`}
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
                </div>
                <div className="dest-detail-rule-side">
                    {linkedRule && (linkedRule.updatedAt || linkedRule.createdAt) && (
                        <span className="text-xs text-[#6b6b6b]">Last Modified: {formatDate(linkedRule.updatedAt ?? linkedRule.createdAt)}</span>
                    )}
                    <Link to={ruleLink} className="dest-detail-rule-btn">
                        <RotateCcw size={16} aria-hidden="true" />
                        {linkedRule ? 'Reconfigure Rule' : 'Create Split Rule'}
                    </Link>
                </div>
            </div>
        </section>
    )

    const accountCard = !isWallet && item && (
        <dl className="dest-detail-acct">
            <div><dt>Account Number</dt><dd className="text-2xl font-semibold tracking-wide">{maskedNumber}</dd></div>
            {item.accountName && <div><dt>Account Name</dt><dd>{item.accountName}</dd></div>}
            <div><dt>Bank Name</dt><dd>{item.bankName ?? '—'}</dd></div>
            {(item.category?.name ?? item.categoryName) && <div><dt>Category</dt><dd>{item.category?.name ?? item.categoryName}</dd></div>}
            {item.narration && <div><dt>Narration</dt><dd>{item.narration}</dd></div>}
            <div><dt>Status</dt><dd className="capitalize">{item.status ?? '—'}</dd></div>
            {(item.createdAt || item.dateAdded) && <div><dt>Date Added</dt><dd>{formatDate(item.createdAt ?? item.dateAdded)}</dd></div>}
        </dl>
    )

    const history = (
        <section className="dest-history" aria-labelledby="dest-history-title">
            <header className="dest-history-head">
                <h3 id="dest-history-title">{isWallet ? 'Wallet Transaction History' : 'Transfer History'}</h3>
                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex h-10 items-center gap-2 rounded-xl border border-navigation-border bg-white px-3">
                        <Search size={16} aria-hidden="true" />
                        <input
                            type="search"
                            aria-label="Search history"
                            value={historySearch}
                            onChange={event => setHistorySearch(event.target.value)}
                            placeholder="Search"
                            className="w-24 bg-transparent text-sm"
                        />
                    </label>
                    {isWallet && (
                        <div className="m-history-tabs !h-10" role="group" aria-label="History filter">
                            {[['all', 'All'], ['allocated', 'Allocated'], ['moved', 'Moved']].map(([value, label]) => (
                                <button key={value} type="button" aria-pressed={historyFilter === value} onClick={() => setHistoryFilter(value)}>
                                    {label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </header>

            {historyQuery.isPending ? (
                <p role="status" className="p-6 text-center text-sm">Loading transactions…</p>
            ) : historyQuery.isError ? (
                <p className="p-6 text-center text-sm text-red-700">
                    Unable to load history.{' '}
                    <button type="button" className="underline" onClick={() => historyQuery.refetch()}>Retry</button>
                </p>
            ) : transactions.length === 0 ? (
                <p className="m-3 rounded-xl bg-white p-6 text-center text-sm text-text-secondary">
                    {historySearch || historyFilter !== 'all'
                        ? 'No transactions match this filter.'
                        : isWallet ? 'No wallet activity yet.' : 'No transfers yet.'}
                </p>
            ) : (
                <div className="dest-history-table">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr>
                                {['Reference', 'Destination', 'Category', 'Date', 'Status', 'Amount'].map(label => (
                                    <th key={label} scope="col">{label}</th>
                                ))}
                                <th scope="col"><span className="sr-only">Receipt</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map(transaction => {
                                const value = transaction.signedAmount ?? transaction.amount
                                const incoming = transaction.direction === 'in' || (transaction.direction == null && value > 0)
                                const label = transaction.description ?? transaction.destinationName ?? 'Transaction'
                                return (
                                    <tr key={transaction.id ?? transaction.reference}>
                                        <td data-label="Reference">{transaction.reference ?? '—'}</td>
                                        <td data-label="Destination">{label}</td>
                                        <td data-label="Category">
                                            <span className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs">
                                                {transaction.category?.name ?? transaction.categoryName ?? transaction.type ?? '—'}
                                            </span>
                                        </td>
                                        <td data-label="Date" className="whitespace-nowrap">{formatDateTime(transaction.createdAt)}</td>
                                        <td data-label="Status"><TransactionStatus status={transaction.status} /></td>
                                        <td data-label="Amount" className={`whitespace-nowrap font-medium ${incoming ? 'text-[#0b7a16]' : isWallet ? 'text-[#0876b9]' : 'text-[#b3402f]'}`}>
                                            {formatMoney(value)}
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                disabled={!transaction.id}
                                                onClick={() => setSelectedTransaction(transaction.id)}
                                                className="grid size-9 place-items-center rounded-full hover:bg-gray-100"
                                            >
                                                <ChevronRight size={18} aria-hidden="true" />
                                                <span className="sr-only">View details and receipt for {transaction.reference ?? label}</span>
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
            <footer className="flex justify-end px-4 py-3">
                <Link to="/transactions" className="text-sm font-medium text-[#0876b9]">
                    View full history<span className="sr-only"> in Transactions</span>
                </Link>
            </footer>
        </section>
    )

    const actionsPanel = item && (
        <>
            {isWallet && !eligible && (
                <p role="status" className="text-sm text-text-secondary">
                    {eligibility.isFetching ? 'Checking transfer eligibility…' : eligibility.isError
                        ? 'Unable to check transfer eligibility.'
                        : 'Moving funds requires completed verification and an active salary account.'}
                    {eligibility.isError && <button className="ml-2 underline" onClick={() => eligibility.refetch()}>Retry</button>}
                </p>
            )}

            {showMove && (
                <form onSubmit={handleMove} className="dest-move rounded-xl border border-gray-200 bg-white p-4 space-y-4">
                    <p className="text-sm font-medium">Move to Salary Account</p>
                    <label className="block text-sm">
                        Amount
                        <input
                            value={amount}
                            disabled={moveMutation.isPending}
                            onChange={event => { setReviewAmount(null); setAmount(event.target.value) }}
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
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Button variant="outline" disabled={moveMutation.isPending} onClick={() => { setShowMove(false); setReviewAmount(null) }}>Cancel</Button>
                        <Button type="submit" disabled={!eligible} isLoading={moveMutation.isPending}>
                            {reviewAmount == null ? 'Review transfer' : 'Confirm transfer'}
                        </Button>
                    </div>
                </form>
            )}

            {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p>}
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </>
    )

    const deleteArea = item && (
        <div className="space-y-2">
            {confirmDelete ? (
                <div className="rounded-xl bg-red-50 p-4 space-y-3">
                    <p className="text-sm text-red-800">
                        Delete this {type}? Its split rule will also be deleted. Past transactions stay in your history. This cannot be undone.
                    </p>
                    <div className="flex gap-3">
                        <Button variant="outline" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</Button>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => { setError(''); deleteMutation.mutate() }}
                            className="w-full rounded-xl bg-red-700 px-4 py-3 text-sm text-white disabled:opacity-50"
                        >
                            {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    disabled={busy || (isWallet && item.balance !== 0)}
                    onClick={() => { setConfirmDelete(true); setShowMove(false) }}
                    className="text-sm text-red-700 disabled:opacity-40"
                >
                    Delete {isWallet ? 'Wallet' : 'Beneficiary'}
                </button>
            )}
            {isWallet && item.balance > 0 && (
                <p className="text-xs text-text-muted">A wallet must be empty before it can be deleted.</p>
            )}
        </div>
    )

    return (
        <section className="dest-page" aria-labelledby="dest-page-title">
            <header className="dest-page-head">
                <button type="button" onClick={onClose} className="settings-m-back !bg-transparent !shadow-none" aria-label="Back to destinations" disabled={busy}>
                    <ArrowLeft size={20} aria-hidden="true" />
                </button>
                <h2 id="dest-page-title" ref={headingRef} tabIndex={-1}>{query.isPending ? 'Loading…' : name}</h2>
                {item && (
                    <div className="dest-page-actions">
                        <button type="button" disabled={busy} onClick={() => onEdit(item)} className="dest-page-edit">
                            <Pencil size={16} aria-hidden="true" />
                            Edit {isWallet ? 'Wallet' : 'Beneficiary'}
                        </button>
                        {isWallet ? (
                            <button
                                type="button"
                                className="dest-page-primary"
                                disabled={busy || !eligible || !(item.balance > 0)}
                                aria-expanded={showMove}
                                onClick={() => { setReviewAmount(null); setShowMove(!showMove); setConfirmDelete(false); setError('') }}
                            >
                                <ArrowLeftRight size={16} aria-hidden="true" />
                                Move
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="dest-page-primary"
                                disabled={busy}
                                onClick={() => { setError(''); statusMutation.mutate(item.status === 'active' ? 'paused' : 'active') }}
                            >
                                {item.status === 'active' ? 'Pause' : 'Activate'}
                            </button>
                        )}
                    </div>
                )}
            </header>

            {query.isPending ? (
                <p role="status" className="p-6">Loading details...</p>
            ) : query.isError ? (
                <div className="space-y-4 p-6">
                    <p role="alert">{getApiError(query.error)}</p>
                    <Button onClick={() => query.refetch()}>Try Again</Button>
                </div>
            ) : isWallet ? (
                <div className="dest-page-body space-y-5">
                    {summaryCards}
                    {actionsPanel}
                    {linkedRuleCard}
                    {history}
                    {deleteArea}
                </div>
            ) : (
                <div className="dest-page-body dest-page-split">
                    <div className="space-y-5">
                        {summaryCards}
                        {linkedRuleCard}
                        {accountCard}
                        {actionsPanel}
                        {deleteArea}
                    </div>
                    {history}
                </div>
            )}

            {selectedTransaction && (
                <TransactionDetails
                    id={selectedTransaction}
                    onClose={() => setSelectedTransaction(null)}
                />
            )}
        </section>
    )
}
