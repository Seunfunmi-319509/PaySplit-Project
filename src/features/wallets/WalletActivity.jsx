import TransactionDetails from '../transactions/TransactionDetails'
import TransactionStatus from '../transactions/TransactionStatus'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import {
    Search,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react'

import { getWalletActivity } from './walletService'
import formatMoney from '../../utils/formatMoney'

function formatDateTime(value) {
    if (!value) return '—'
    const date = new Date(value)
    const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos' })
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Lagos' }).replace(' ', '')
    return `${day} | ${time}`
}

const filters = [
    ['all', 'All'],
    ['in', 'Money in'],
    ['out', 'Money out'],
]

export default function WalletActivity() {
    const [receipt, setReceipt] = useState(null)
    const [search, setSearch] = useState('')
    const [direction, setDirection] = useState('all')
    const [page, setPage] = useState(1)

    const query = useQuery({
        queryKey: [
            'wallets',
            'activity',
            direction,
            search,
            page,
        ],

        queryFn: () =>
            getWalletActivity({
                page,
                limit: 10,
                direction,
                search: search.trim() || undefined,
            }),
    })

    const rows = Array.isArray(query.data)
        ? query.data
        : query.data?.data ?? []

    const pagination = query.data?.pagination

    return (
        <section className="rounded-[24px] border border-navigation-border bg-[#f7f7f7] p-2">

            <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-2">

                <h2 className="text-base font-medium">
                    All Wallet Activity
                </h2>

                <div className="flex flex-wrap items-center gap-3">

                    <label className="flex items-center gap-2 rounded-xl border border-navigation-border px-3 py-2">

                        <Search size={17} className="text-text-muted" />

                        <input
                            aria-label="Search wallet activity"
                            value={search}
                            onChange={event => {
                                setSearch(event.target.value)
                                setPage(1)
                            }}
                            placeholder="Search"
                            className="w-28 bg-transparent text-sm"
                        />

                    </label>

                    <div className="flex rounded-xl border border-navigation-border bg-[#eeeeee] p-1">

                        {filters.map(([value, label]) => (

                            <button
                                key={value}
                                type="button"
                                aria-pressed={direction === value}
                                onClick={() => {
                                    setDirection(value)
                                    setPage(1)
                                }}
                                className={`rounded-lg px-3 py-2 text-xs ${
                                    direction === value
                                        ? 'bg-white shadow-sm'
                                        : ''
                                }`}
                            >
                                {label}
                            </button>

                        ))}

                    </div>

                </div>

            </header>

            <div className="ledger-wrap overflow-x-auto rounded-[20px] border border-navigation-border bg-white">
                <table role="table" className="ledger ledger-760 w-full min-w-[760px] text-left text-sm">

                    <thead className="border-b border-gray-200 text-xs font-normal text-text-secondary">

                        <tr role="row">
                            {[
                                'Reference',
                                'Destination',
                                'Category',
                                'Date',
                                'Status',
                                'Amount',
                            ].map(label => (

                                <th role="columnheader"
                                    key={label}
                                    scope="col"
                                    className="px-4 py-4 font-normal"
                                >
                                    {label}
                                </th>

                            ))}
                                <th role="columnheader" scope="col" className="px-2 py-4"><span className="sr-only">Receipt</span></th>
                        </tr>

                    </thead>

                    <tbody className="divide-y divide-gray-200">

                        {query.isPending ? (

                            <tr role="row">
                                <td role="cell" colSpan={7} className="p-12 text-center">
                                    Loading activity...
                                </td>
                            </tr>

                        ) : query.isError ? (

                            <tr role="row">
                                <td role="cell" colSpan={7} className="p-12 text-center">

                                    <button
                                        type="button"
                                        onClick={() => query.refetch()}
                                        className="text-red-700"
                                    >
                                        Unable to load activity. Retry
                                    </button>

                                </td>
                            </tr>

                        ) : rows.length === 0 ? (

                            <tr role="row">
                                <td role="cell" colSpan={7} className="p-12 text-center">

                                    <p className="font-medium">
                                        No wallet activity yet
                                    </p>

                                    <p className="mt-2 text-sm text-text-secondary">
                                        Your wallet transactions will appear here.
                                    </p>

                                </td>
                            </tr>

                        ) : rows.map(row => (

                            <tr role="row" key={row.id ?? row.reference}>

                                <td role="cell" data-label="Reference" className="px-4 py-4">
                                    {row.reference ?? '—'}
                                </td>

                                <td role="cell" data-label="Destination" className="px-4 py-4">
                                    {row.walletName ??
                                        row.destinationName ??
                                        row.description ??
                                        '—'}
                                </td>

                                <td role="cell" data-label="Category" className="px-4 py-4">
                                    <span className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs">
                                        {row.category?.name ?? row.categoryName ?? row.type ?? '—'}
                                    </span>
                                </td>

                                <td role="cell" data-label="Date" className="px-4 py-4 whitespace-nowrap">
                                    {formatDateTime(row.createdAt)}
                                </td>

                                <td role="cell" data-label="Status" className="px-4 py-4">
                                    <TransactionStatus status={row.status} />
                                </td>

                                <td role="cell" data-label="Amount" className={`px-4 py-4 font-medium whitespace-nowrap ${
                                    row.direction === 'in' || (row.direction == null && (row.signedAmount ?? row.amount) > 0)
                                        ? 'text-[#0b7a16]'
                                        : 'text-[#0876b9]'
                                }`}>
                                    {formatMoney(
                                        row.signedAmount ?? row.amount
                                    )}
                                </td>

                                <td role="cell" className="px-2 py-4">
                                    <button
                                        type="button"
                                        disabled={!row.id}
                                        onClick={() => setReceipt(row.id)}
                                        className="grid size-9 place-items-center rounded-full hover:bg-gray-100 disabled:opacity-40"
                                    >
                                        <ChevronRight size={18} aria-hidden="true" />
                                        <span className="sr-only">View details and receipt for {row.reference ?? 'this transaction'}</span>
                                    </button>
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">

                <p className="text-xs text-text-muted">
                    Showing {rows.length} of {
                        pagination?.total ?? rows.length
                    } activity entries
                </p>

                <div className="flex items-center gap-3">

                    <button
                        type="button"
                        aria-label="Previous page"
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                        className="rounded-full bg-gray-200 p-2 disabled:opacity-30"
                    >
                        <ChevronLeft size={16} />
                    </button>

                    <span className="flex size-8 items-center justify-center rounded-full bg-black text-xs text-white">
                        {page}
                    </span>

                    <button
                        type="button"
                        aria-label="Next page"
                        disabled={page >= (pagination?.pages ?? 1)}
                        onClick={() => setPage(page + 1)}
                        className="rounded-full bg-gray-200 p-2 disabled:opacity-30"
                    >
                        <ChevronRight size={16} />
                    </button>

                </div>

            </footer>

            {receipt && <TransactionDetails id={receipt} onClose={() => setReceipt(null)} />}
        </section>
    )
}