import TransactionDetails from '../transactions/TransactionDetails'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight } from 'lucide-react'

import api from '../../services/api'
import formatMoney from '../../utils/formatMoney'
import searchIcon from '../../assets/figma/search.svg'

const tabs = [
    { label: 'All Transactions', value: 'all' },
    { label: 'Wallets', value: 'wallet' },
    { label: 'Beneficiaries', value: 'beneficiary' },
]

const statusStyles = {
    success: 'bg-green-50 text-green-700',
    pending: 'bg-amber-50 text-amber-800',
    failed: 'bg-red-50 text-red-700',
    reversed: 'bg-gray-100 text-gray-700',
}

export default function RecentActivity() {
    const [receipt, setReceipt] = useState(null)
    const [activeTab, setActiveTab] = useState('all')
    const [search, setSearch] = useState('')
    const [searchTerm, setSearchTerm] = useState('')

    const query = useQuery({
        queryKey: [
            'dashboard',
            'transactions',
            activeTab,
            searchTerm,
        ],

        queryFn: async () => {
            const response = await api.get('/transactions', {
                params: {
                    page: 1,
                    limit: 5,
                    type: activeTab,
                    search: searchTerm || undefined,
                },
            })

            return response.data
        },
    })

    const transactions = query.data?.data ?? []

    return (
        <section className="min-w-0 rounded-[24px] border border-navigation-border bg-[#f7f7f7] p-2 text-charcoal">

            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2">

                <h2 className="text-base font-medium">
                    Recent Activity & Splits
                </h2>

                <div className="flex flex-wrap items-center gap-3">

                    <form
                        onSubmit={event => {
                            event.preventDefault()
                            setSearchTerm(search.trim())
                        }}
                        className="flex items-center gap-2 h-10 px-3 border border-navigation-border rounded-xl"
                    >

                        <button
                            type="submit"
                            aria-label="Search transactions"
                        >
                            <img
                                src={searchIcon}
                                alt=""
                                className="size-5"
                            />
                        </button>

                        <input
                            type="search"
                            aria-label="Search recent activity"
                            placeholder="Search"
                            value={search}
                            onChange={event => {
                                setSearch(event.target.value)

                                if (!event.target.value) {
                                    setSearchTerm('')
                                }
                            }}
                            className="w-24 min-w-0 text-sm bg-transparent"
                        />

                    </form>

                    <div
                        className="flex flex-wrap max-w-full gap-1 rounded-xl border border-navigation-border bg-[#f0f0f0] p-1"
                        aria-label="Transaction filters"
                    >

                        {tabs.map(tab => (
                            <button
                                key={tab.value}
                                type="button"
                                aria-pressed={activeTab === tab.value}
                                onClick={() => setActiveTab(tab.value)}
                                className={`shrink-0 px-2 py-2 rounded-lg text-xs ${
                                    activeTab === tab.value
                                        ? 'bg-white text-charcoal font-medium shadow-sm'
                                        : 'text-dashboard-muted hover:bg-gray-100'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}

                    </div>

                </div>

            </div>

            {/* Transactions table */}
            <div className="ledger-wrap mt-2 overflow-x-auto rounded-[20px] border border-navigation-border bg-white">
                <table role="table" className="ledger ledger-580 w-full min-w-[580px] text-left text-sm [&_td]:px-3 [&_th]:px-3">

                    <thead className="border-b border-navigation-border text-dashboard-muted text-xs">

                        <tr role="row">
                            <th role="columnheader" scope="col" className="py-4 font-normal">
                                Destination / Rule
                            </th>

                            <th role="columnheader" scope="col" className="py-4 font-normal">
                                Category
                            </th>

                            <th role="columnheader" scope="col" className="py-4 font-normal">
                                Date
                            </th>

                            <th role="columnheader" scope="col" className="py-4 font-normal">
                                Status
                            </th>

                            <th role="columnheader" scope="col" className="py-4 font-normal text-right">
                                Amount
                            </th>
                        </tr>

                    </thead>

                    <tbody>

                        {query.isPending ? (

                            <tr role="row">
                                <td role="cell" colSpan={5} className="py-12 text-center text-dashboard-muted">
                                    Loading transactions...
                                </td>
                            </tr>

                        ) : query.isError ? (

                            <tr role="row">
                                <td role="cell" colSpan={5} className="py-12 text-center">

                                    <p className="text-red-700">
                                        Unable to load transactions.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => query.refetch()}
                                        className="mt-2 text-[#0876b9] underline"
                                    >
                                        Try again
                                    </button>

                                </td>
                            </tr>

                        ) : transactions.length === 0 ? (

                            <tr role="row">
                                <td role="cell" colSpan={5} className="py-12 text-center">

                                    <p className="text-lg font-medium">
                                        {searchTerm
                                            ? 'No transactions found'
                                            : 'No activity yet'}
                                    </p>

                                    <p className="mt-2 text-sm">
                                        {searchTerm
                                            ? 'Try a different search term.'
                                            : 'Activities will be displayed here.'}
                                    </p>

                                </td>
                            </tr>

                        ) : (

                            transactions.map(transaction => (
                                <tr role="row"
                                    key={transaction.id}
                                    className="border-b last:border-b-0 border-navigation-border"
                                >

                                    <td role="cell" data-label="Destination / Rule" className="py-4">
                                        {transaction.id ? (
                                            <button className="min-h-10 text-left text-primary-dark underline"
                                                onClick={() => setReceipt(transaction.id)}>
                                                {transaction.description ?? transaction.reference ?? 'View transaction'}
                                            </button>
                                        ) : transaction.description ?? 'Transaction'}
                                    </td>

                                    <td role="cell" data-label="Category" className="py-4 capitalize">
                                        {transaction.type ?? '—'}
                                    </td>

                                    <td role="cell" data-label="Date" className="py-4 whitespace-nowrap">
                                        {transaction.createdAt
                                            ? new Date(transaction.createdAt)
                                                .toLocaleDateString('en-NG', {
                                                    timeZone: 'Africa/Lagos',
                                                })
                                            : '—'}
                                    </td>

                                    <td role="cell" data-label="Status" className="py-4">

                                        <span className={`inline-block px-2 py-1 rounded-full text-xs capitalize ${
                                            statusStyles[transaction.status]
                                            ?? 'bg-gray-100 text-gray-700'
                                        }`}>
                                            {transaction.status ?? 'Unknown'}
                                        </span>

                                    </td>

                                    <td role="cell" data-label="Amount" className="py-4 text-right whitespace-nowrap font-medium">
                                        {formatMoney(transaction.signedAmount)}
                                    </td>

                                </tr>
                            ))

                        )}

                    </tbody>

                </table>

            </div>

            {transactions.length > 0 && (

                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">

                    <p className="text-xs text-dashboard-muted">
                        Showing {transactions.length} of{' '}
                        {query.data?.pagination?.total ?? transactions.length}
                        {' '}activity entries
                    </p>

                    <Link
                        to="/transactions"
                        className="flex items-center gap-1 text-sm text-[#0876b9]"
                    >
                        View Full Ledger
                        <ChevronRight size={16} />
                    </Link>

                </div>

            )}

            {receipt && <TransactionDetails id={receipt} onClose={() => setReceipt(null)} />}
        </section>
    )
}