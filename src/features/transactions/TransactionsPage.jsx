import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import {
    useQuery,
    useMutation,
} from '@tanstack/react-query'

import {
    Search,
    Download,
    ChevronRight,
    ChevronLeft,
    ArrowDownLeft,
    ArrowUpRight,
    ReceiptText,
    Send,
    Upload,
    FileText,
    SlidersHorizontal,
} from 'lucide-react'

import {
    getTransactions,
    exportTransactions,
} from './transactionService'

import TransactionDetails from './TransactionDetails'
import TransactionStatus from './TransactionStatus'

import formatMoney from '../../utils/formatMoney'
import downloadFile from '../../utils/downloadFile'
import printStatement from '../../utils/printStatement'
import getApiError from '../../utils/getApiError'

const selectClass =
    'block w-full min-w-0 min-h-10 rounded-xl border border-navigation-border bg-white px-3 text-sm'


const mobileTypes = [
    ['all', 'All'],
    ['wallet', 'Wallets'],
    ['beneficiary', 'Transfer'],
]

function monthKey(value) {
    return value
        ? new Date(value).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' })
        : 'Undated'
}

function groupByMonth(items) {
    const groups = []
    for (const item of items) {
        const key = monthKey(item.createdAt)
        const last = groups[groups.length - 1]
        if (last?.key === key) last.items.push(item)
        else groups.push({ key, items: [item] })
    }
    return groups
}

function formatDateTime(value) {
    if (!value) return '—'
    const date = new Date(value)
    const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos' })
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Lagos' }).replace(' ', '')
    return `${day} | ${time}`
}

function describe(transaction) {
    const amount = transaction.signedAmount ?? transaction.amount
    const incoming = transaction.direction === 'in' || (transaction.direction == null && amount > 0)
    return { amount, incoming }
}

export default function TransactionsPage() {
    const [searchParams] = useSearchParams()

    const [search, setSearch] = useState('')
    const [type, setType] = useState('all')
    const [status, setStatus] = useState('all')
    const [direction, setDirection] = useState('all')
    const [from, setFrom] = useState('')
    const [to, setTo] = useState('')
    const [expanded, setExpanded] = useState(false)
    const [page, setPage] = useState(1)
    const [selectedId, setSelectedId] = useState(null)

    const advanced = status !== 'all' || direction !== 'all' || from || to
    const invalidDates = Boolean(
        from && to && from > to
    )

    const filters = {
        type,
        direction,
        ...(status !== 'all' ? { status } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
    }

    const query = useQuery({
        queryKey: ['transactions', filters, page],
        queryFn: () => getTransactions({
            ...filters,
            page,
            limit: 10,
        }),
        enabled: !invalidDates,
    })

    const exportMutation = useMutation({
        mutationFn: () => exportTransactions(filters),

        onSuccess: blob => {
            downloadFile(
                blob,
                `paysplit-statement-${new Date()
                    .toISOString()
                    .slice(0, 10)}.csv`
            )
        },
    })

    const pdfMutation = useMutation({
        mutationFn: async () => {
            const blob = await exportTransactions(filters)
            const period = from || to
                ? `Period: ${from || 'start'} to ${to || 'today'}`
                : 'All dates'
            await printStatement(blob, { period })
        },
    })

    const transactions = Array.isArray(query.data)
        ? query.data
        : query.data?.data ?? []

    const pagination = query.data?.pagination

    function updateFilter(setter, value) {
        setter(value)
        setPage(1)
    }

    function resetFilters() {
        setSearch('')
        setType('all')
        setStatus('all')
        setDirection('all')
        setFrom('')
        setTo('')
        setPage(1)
    }

    return (
        <section className="min-h-[calc(100dvh-63px)] lg:bg-[#fbfdff] pb-5">


            {/* Mobile history, Figma App Design / History (6279:7589) */}
            <div className="m-history lg:hidden">
                <div className="m-history-top">
                    <label className="m-history-search">
                        <Search size={20} aria-hidden="true" />
                        <input
                            type="search"
                            aria-label="Search transactions"
                            value={search}
                            onChange={event => updateFilter(setSearch, event.target.value)}
                            placeholder="Search"
                        />
                    </label>

                    <div className="m-history-row">
                        <div className="m-history-tabs" role="group" aria-label="Transaction type">
                            {mobileTypes.map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={type === value}
                                    onClick={() => updateFilter(setType, value)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="m-history-export"
                            disabled={invalidDates || exportMutation.isPending}
                            onClick={() => exportMutation.mutate()}
                        >
                            <Upload size={16} aria-hidden="true" />
                            {exportMutation.isPending ? 'Exporting…' : 'Export'}
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                    <button
                        type="button"
                        className="m-history-more"
                        aria-controls="history-filters"
                        aria-expanded={expanded}
                        onClick={() => setExpanded(!expanded)}
                    >
                        {expanded ? 'Hide filters' : 'More filters'}{advanced || type === 'salary' ? ' (active)' : ''}
                    </button>
                    <button
                        type="button"
                        className="m-history-more"
                        disabled={invalidDates || pdfMutation.isPending}
                        onClick={() => pdfMutation.mutate()}
                    >
                        {pdfMutation.isPending ? 'Preparing PDF…' : 'Statement PDF'}
                    </button>
                    </div>
                </div>

                {(exportMutation.isError || pdfMutation.isError) && (
                    <p role="alert" className="mx-4 mt-3 text-sm text-red-700">{getApiError(exportMutation.error ?? pdfMutation.error)}</p>
                )}

                <div className="m-history-list" aria-live="polite" aria-busy={query.isPending}>
                    {invalidDates ? (
                        <p className="m-history-empty">Select a valid date range.</p>
                    ) : query.isPending ? (
                        <p className="m-history-empty" role="status">Loading transactions…</p>
                    ) : query.isError ? (
                        <div className="m-history-empty">
                            <p className="text-red-700">{getApiError(query.error)}</p>
                            <button type="button" onClick={() => query.refetch()} className="mt-3 underline">Retry</button>
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="m-history-empty">
                            <ReceiptText size={40} className="mx-auto mb-4 text-primary" aria-hidden="true" />
                            <p className="font-medium text-charcoal">No transactions yet</p>
                            <p className="mt-2">Your salary splits and transfers will appear here.</p>
                        </div>
                    ) : groupByMonth(transactions).map(group => (
                        <section key={group.key} className="m-history-group" aria-label={group.key}>
                            <h2>{group.key.split(' ')[0]}</h2>
                            <ul>
                                {group.items.map(transaction => {
                                    const { amount, incoming } = describe(transaction)
                                    const name = transaction.destinationName ?? transaction.destination?.name ?? transaction.description ?? 'Transaction'
                                    return (
                                        <li key={transaction.id}>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedId(transaction.id)}
                                            >
                                                <span className={`m-history-logo ${incoming ? 'is-in' : transaction.type === 'wallet' ? 'is-wallet' : 'is-out'}`} aria-hidden="true">
                                                    {incoming ? <ArrowDownLeft size={14} /> : <Send size={14} />}
                                                </span>
                                                <span className="m-history-name">
                                                    <span>{name}</span>
                                                    <span>
                                                        {transaction.createdAt
                                                            ? new Date(transaction.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos' })
                                                            : '—'}
                                                    </span>
                                                </span>
                                                <span className="m-history-amount">
                                                    <span className={incoming ? 'text-[#0b7a16]' : 'text-[#b3402f]'}>{formatMoney(amount)}</span>
                                                    <TransactionStatus status={transaction.status} />
                                                </span>
                                                <span className="sr-only">View details</span>
                                            </button>
                                        </li>
                                    )
                                })}
                            </ul>
                        </section>
                    ))}
                </div>

                {(pagination?.pages ?? 1) > 1 && (
                    <nav className="m-history-pager" aria-label="Transaction pages">
                        <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></button>
                        <span>Page {page} of {pagination.pages}</span>
                        <button type="button" aria-label="Next page" disabled={page >= pagination.pages} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></button>
                    </nav>
                )}
            </div>

            <header className="hidden lg:flex flex-wrap items-center justify-between gap-4 py-5 lg:px-9">

                <div>

                    <h1 className="font-display text-2xl leading-8">
                        Transactions
                    </h1>

                    <div className="mt-2 flex gap-2 text-sm">

                        <Link
                            to="/dashboard"
                            className="text-[#0876b9]"
                        >
                            Dashboard
                        </Link>

                        <span className="text-[#bec2cc]">/</span>

                        <span className="text-[#727a90]">
                            Transactions
                        </span>

                    </div>

                </div>

                <div className="flex flex-wrap gap-3">
                <button
                    disabled={
                        invalidDates ||
                        exportMutation.isPending
                    }
                    onClick={() => exportMutation.mutate()}
                    className="flex h-[60px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-dark disabled:opacity-50"
                >
                    <Download size={18} />

                    {exportMutation.isPending
                        ? 'Exporting...'
                        : 'Export Statement CSV'}
                </button>

                <button
                    type="button"
                    disabled={invalidDates || pdfMutation.isPending}
                    onClick={() => pdfMutation.mutate()}
                    className="flex h-[60px] items-center gap-2 rounded-xl border border-primary-dark px-4 text-sm font-medium text-primary-dark disabled:opacity-50"
                >
                    <FileText size={18} aria-hidden="true" />
                    {pdfMutation.isPending ? 'Preparing PDF…' : 'Statement PDF'}
                </button>
                </div>

            </header>

            <div className="max-lg:contents rounded-[32px] border border-navigation-border bg-white p-4 lg:mx-5">

                <section className="max-lg:contents space-y-3 rounded-[24px] border border-navigation-border bg-[#f9f9f9] p-2">

                    <header className="hidden lg:flex flex-wrap items-center justify-between gap-3 px-4 py-2">

                        <h2 className="text-lg">
                            Transaction & Splits History
                        </h2>

                        <div className="history-search flex flex-wrap gap-3">

                            <label className="flex h-10 items-center gap-3 rounded-xl border border-navigation-border px-[14px]">

                                <Search size={18} />

                                <input
                                    autoFocus={
                                        searchParams.get('search') === 'true'
                                    }
                                    aria-label="Search transactions"
                                    value={search}
                                    onChange={event =>
                                        updateFilter(
                                            setSearch,
                                            event.target.value
                                        )
                                    }
                                    placeholder="Search"
                                    className="w-28 bg-transparent text-sm"
                                />

                            </label>

                            <div className="flex flex-wrap rounded-xl border border-navigation-border bg-[#eee] p-1">

                                {['all', 'wallet', 'beneficiary', 'salary'].map(item => (

                                    <button
                                        key={item}
                                        aria-pressed={type === item}
                                        onClick={() =>
                                            updateFilter(setType, item)
                                        }
                                        className={`rounded-lg px-3 py-2 text-xs capitalize ${
                                            type === item
                                                ? 'bg-white'
                                                : ''
                                        }`}
                                    >
                                        {item}
                                    </button>

                                ))}

                            </div>

                            <button
                                type="button"
                                aria-controls="history-filters"
                                aria-expanded={expanded}
                                onClick={() => setExpanded(!expanded)}
                                className="flex h-10 items-center gap-2 rounded-xl border border-navigation-border px-3 text-sm"
                            >
                                <SlidersHorizontal size={16} aria-hidden="true" />
                                Filters{advanced ? ' (active)' : ''}
                            </button>

                        </div>

                    </header>

                    <button
                        className="hidden"
                        aria-controls="history-filters"
                        aria-expanded={expanded}
                        onClick={() => setExpanded(!expanded)}
                    >
                        {expanded ? 'Hide filters' : 'More filters'}{advanced ? ' (active)' : ''}
                    </button>

                    <div id="history-filters" className={expanded
                        ? 'm-history-filters flex flex-wrap items-end gap-3 px-4'
                        : 'hidden'}>

                        <label className="space-y-1 text-xs lg:hidden">

                            <span className="block">Type</span>

                            <select
                                value={type}
                                onChange={event => updateFilter(setType, event.target.value)}
                                className={selectClass}
                            >
                                <option value="all">All</option>
                                <option value="wallet">Wallets</option>
                                <option value="beneficiary">Transfers</option>
                                <option value="salary">Salary</option>
                            </select>

                        </label>

                        <label className="space-y-1 text-xs">

                            <span className="block">Status</span>

                            <select
                                value={status}
                                onChange={event =>
                                    updateFilter(setStatus, event.target.value)
                                }
                                className={selectClass}
                            >

                                {['all', 'pending', 'success', 'failed', 'reversed'].map(item => (

                                    <option key={item} value={item}>
                                        {item}
                                    </option>

                                ))}

                            </select>

                        </label>

                        <label className="space-y-1 text-xs">

                            <span className="block">Direction</span>

                            <select
                                value={direction}
                                onChange={event =>
                                    updateFilter(setDirection, event.target.value)
                                }
                                className={selectClass}
                            >
                                <option value="all">All</option>
                                <option value="in">Money in</option>
                                <option value="out">Money out</option>
                            </select>

                        </label>

                        <label className="space-y-1 text-xs">

                            <span className="block">From</span>

                            <input
                                type="date"
                                value={from}
                                onChange={event =>
                                    updateFilter(setFrom, event.target.value)
                                }
                                className={selectClass}
                            />

                        </label>

                        <label className="space-y-1 text-xs">

                            <span className="block">To</span>

                            <input
                                type="date"
                                value={to}
                                onChange={event =>
                                    updateFilter(setTo, event.target.value)
                                }
                                className={selectClass}
                            />

                        </label>

                        <button
                            onClick={resetFilters}
                            className="min-h-10 text-sm text-[#0876b9] underline"
                        >
                            Clear Filters
                        </button>

                    </div>

                    {invalidDates && (

                        <p role="alert" className="px-4 text-sm text-red-700">
                            The start date cannot be after the end date.
                        </p>

                    )}

                    {(exportMutation.isError || pdfMutation.isError) && (

                        <p role="alert" className="hidden lg:block px-4 text-sm text-red-700">
                            {getApiError(exportMutation.error ?? pdfMutation.error)}
                        </p>

                    )}

                    <div className="hidden lg:block ledger-wrap overflow-x-auto rounded-[20px] border border-navigation-border bg-white">
                        <table role="table" className="ledger ledger-900 w-full min-w-[900px] text-left text-sm">

                            <thead className="border-b border-gray-200 text-xs text-text-secondary">

                                <tr role="row">

                                    {[
                                        'Reference',
                                        'Destination',
                                        'Category',
                                        'Date',
                                        'Status',
                                        'Amount',
                                        'Action',
                                    ].map(label => (

                                        <th role="columnheader"
                                            key={label}
                                            scope="col"
                                            className="px-4 py-4 font-normal"
                                        >
                                            {label}
                                        </th>

                                    ))}

                                </tr>

                            </thead>

                            <tbody className="divide-y divide-gray-200">

                                {invalidDates ? (

                                    <tr role="row">
                                        <td role="cell" colSpan={7} className="p-12 text-center">
                                            Select a valid date range.
                                        </td>
                                    </tr>

                                ) : query.isPending ? (

                                    <tr role="row">
                                        <td role="cell" colSpan={7} className="p-12 text-center">
                                            Loading transactions...
                                        </td>
                                    </tr>

                                ) : query.isError ? (

                                    <tr role="row">

                                        <td role="cell" colSpan={7} className="p-12 text-center">

                                            <p className="text-red-700">
                                                {getApiError(query.error)}
                                            </p>

                                            <button
                                                onClick={() => query.refetch()}
                                                className="mt-3 underline"
                                            >
                                                Retry
                                            </button>

                                        </td>

                                    </tr>

                                ) : transactions.length === 0 ? (

                                    <tr role="row">

                                        <td role="cell" colSpan={7} className="p-12 text-center">

                                            <ReceiptText
                                                size={40}
                                                className="mx-auto mb-4 text-primary"
                                            />

                                            <p className="font-medium">
                                                No transactions found
                                            </p>

                                            <p className="mt-2 text-text-secondary">
                                                Your matching transactions will appear here.
                                            </p>

                                        </td>

                                    </tr>

                                ) : transactions.map(transaction => {

                                    const amount =
                                        transaction.signedAmount ??
                                        transaction.amount

                                    const incoming =
                                        transaction.direction === 'in' ||
                                        (
                                            transaction.direction == null &&
                                            amount > 0
                                        )

                                    const amountColor = incoming
                                        ? 'text-green-700'
                                        : transaction.type === 'wallet'
                                            ? 'text-[#0876b9]'
                                            : 'text-red-700'

                                    return (

                                        <tr role="row"
                                            key={transaction.id}
                                            className="hover:bg-gray-50"
                                        >

                                            <td role="cell" data-label="Reference" className="px-4 py-4">
                                                <span className="block wrap-anywhere">{transaction.reference ?? '—'}</span>
                                                <span className="block text-xs text-text-secondary">{transaction.description}</span>
                                                <span className="block text-xs capitalize text-text-secondary">{transaction.type?.replaceAll('_', ' ')}</span>
                                            </td>

                                            <td role="cell" data-label="Destination" className="px-4 py-4">

                                                <div className="flex items-center gap-2">

                                                    <span className={`rounded-lg bg-gray-50 p-1 ${amountColor}`}>

                                                        {incoming
                                                            ? <ArrowDownLeft size={16} />
                                                            : <ArrowUpRight size={16} />}

                                                    </span>

                                                    {transaction.destinationName ??
                                                        transaction.destination?.name ??
                                                        transaction.description ??
                                                        '—'}

                                                </div>
                                                {(transaction.sourceName || transaction.source?.name) && (
                                                    <span className="text-xs text-text-secondary">From {transaction.sourceName ?? transaction.source.name}</span>
                                                )}

                                            </td>

                                            <td role="cell" data-label="Category" className="px-4 py-4">

                                                <span className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs">

                                                    {transaction.category?.name ??
                                                        transaction.categoryName ??
                                                        transaction.type ??
                                                        '—'}

                                                </span>

                                            </td>

                                            <td role="cell" data-label="Date" className="whitespace-nowrap px-4 py-4">

                                                {formatDateTime(transaction.createdAt)}

                                            </td>

                                            <td role="cell" data-label="Status" className="px-4 py-4">

                                                <TransactionStatus
                                                    status={transaction.status}
                                                />

                                            </td>

                                            <td role="cell" data-label="Amount" className={`whitespace-nowrap px-4 py-4 font-medium ${amountColor}`}>
                                                {formatMoney(amount)}
                                            </td>

                                            <td role="cell" data-label="Action" className="px-4 py-4">

                                                <button
                                                    aria-label={`View transaction ${transaction.reference ?? transaction.id}`}
                                                    onClick={() =>
                                                        setSelectedId(transaction.id)
                                                    }
                                                >
                                                    <ChevronRight size={20} />
                                                </button>

                                            </td>

                                        </tr>

                                    )
                                })}

                            </tbody>

                        </table>

                    </div>

                    <footer className="hidden lg:flex flex-wrap items-center justify-between gap-3 px-3 py-3 text-xs">

                        <p className="text-text-secondary">

                            Showing {transactions.length} of {
                                pagination?.total ??
                                transactions.length
                            } activity entries

                        </p>

                        <div className="flex items-center gap-3">

                            <button
                                aria-label="Previous page"
                                disabled={page <= 1}
                                onClick={() => setPage(page - 1)}
                                className="rounded-full bg-gray-100 p-2 disabled:opacity-30"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            <span className="flex size-8 items-center justify-center rounded-full bg-black text-white">
                                {page}
                            </span>

                            <button
                                aria-label="Next page"
                                disabled={
                                    page >= (pagination?.pages ?? 1)
                                }
                                onClick={() => setPage(page + 1)}
                                className="rounded-full bg-gray-100 p-2 disabled:opacity-30"
                            >
                                <ChevronRight size={16} />
                            </button>

                        </div>

                    </footer>

                </section>

            </div>

            {selectedId && (

                <TransactionDetails
                    id={selectedId}
                    onClose={() => setSelectedId(null)}
                />

            )}

        </section>
    )
}