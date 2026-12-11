import { useState, useRef } from 'react'

import {
    Link,
    NavLink,
    useLocation,
} from 'react-router-dom'

import { useQuery } from '@tanstack/react-query'

import {
    Plus,
    Wallet,
    Users,
    ChevronRight,
    Landmark,
} from 'lucide-react'

import { getWallets } from '../wallets/walletService'
import { getBeneficiaries } from '../beneficiaries/beneficiaryService'

import WalletForm from '../wallets/WalletForm'
import WalletCard from '../wallets/WalletCard'
import WalletActivity from '../wallets/WalletActivity'

import BeneficiaryForm from '../beneficiaries/BeneficiaryForm'
import DestinationDetails from './DestinationDetails'

import Button from '../../components/ui/Button'
import getApiError from '../../utils/getApiError'

export default function DestinationsPage() {
    const location = useLocation()

    const isWallet =
        location.pathname === '/wallets'

    const [saved, setSaved] = useState(null)
    const detailsTrigger = useRef(null)
    const [modal, setModal] = useState(null)
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('all')
    const [beneficiaryPage, setBeneficiaryPage] = useState(1)

    const walletsQuery = useQuery({
        queryKey: ['wallets'],
        queryFn: getWallets,
        enabled: isWallet,
    })

    const beneficiariesQuery = useQuery({
        queryKey: [
            'beneficiaries',
            beneficiaryPage, search.trim(), status,
        ],

        queryFn: () =>
            getBeneficiaries({
                ...(search.trim() && { search: search.trim() }),
                ...(status !== 'all' && { status }),
                page: beneficiaryPage,
                limit: 10,
            }),

        enabled: !isWallet,
    })

    const query = isWallet
        ? walletsQuery
        : beneficiariesQuery

    const items = Array.isArray(query.data)
        ? query.data
        : query.data?.data ?? []

    const type = isWallet
        ? 'wallet'
        : 'beneficiary'

    const createLabel = isWallet
        ? 'Create Wallet'
        : 'Add Beneficiary'

    const EmptyIcon = isWallet ? Wallet : Users

    function openCreate() {
        setSaved(null)
        setModal({
            action: 'create',
            type,
        })
    }

    function closeDetails() {
        closeModal()
        requestAnimationFrame(() => detailsTrigger.current?.focus?.())
    }

    function openDetails(item) {
        detailsTrigger.current = document.activeElement
        setModal({
            action: 'details',
            type,
            id: item.id,
        })
    }

    function closeModal() {
        setModal(null)
    }

    return (
        <section className="min-h-[calc(100dvh-63px)] bg-[#fbfdff] pb-5">

            <header className="py-5 lg:px-9">

                <h1 className="font-display text-2xl">
                    Destinations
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
                        Destinations
                    </span>

                </div>

            </header>
            {saved?.type === type && (
                <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary-light p-4 text-sm text-primary-dark lg:mx-5">
                    <span>{isWallet ? 'Wallet' : 'Beneficiary'} {saved.edit ? 'updated' : 'created'} successfully.</span>
                    <Link className="font-semibold underline" to={isWallet ? '/beneficiaries' : '/split-rules'}>
                        {isWallet ? 'Manage beneficiaries' : 'Configure split rules'}
                    </Link>
                    <Link className="underline" to="/setup">Review setup</Link>
                </div>
            )}

            {modal?.action === 'details' && (

                <DestinationDetails
                    id={modal.id}
                    type={modal.type}
                    onClose={closeDetails}
                    onEdit={item =>
                        setModal({
                            action: 'edit',
                            type: modal.type,
                            item,
                        })
                    }
                />

            )}

            <div hidden={modal?.action === 'details'} className="dest-card rounded-[32px] border border-navigation-border bg-white p-4 lg:mx-5 space-y-4">

                <header className="dest-head flex flex-wrap items-center justify-between gap-3 lg:px-4">

                    <nav
                        aria-label="Destination type"
                        className="dest-toggle flex items-center rounded-[14px] bg-[#f9f9f9] p-[3px]"
                    >

                        {[
                            ['/wallets', 'Wallets'],
                            ['/beneficiaries', 'Beneficiary'],
                        ].map(([path, label]) => (

                            <NavLink
                                key={path}
                                to={path}
                                className={({ isActive }) =>
                                    `rounded-xl px-3 py-2 text-sm ${
                                        isActive
                                            ? 'border border-white bg-black/5 font-medium text-black'
                                            : 'text-[#666666]'
                                    }`
                                }
                            >
                                {label}
                            </NavLink>

                        ))}

                    </nav>

                    <button
                        type="button"
                        onClick={openCreate}
                        className="dest-create flex h-[37px] items-center gap-2 rounded-xl bg-primary px-[14px] text-sm text-primary-dark"
                    >
                        <Plus size={16} />
                        {createLabel}
                    </button>

                </header>

                {!isWallet && (
                    <div className="flex flex-wrap gap-3">
                        <input
                            aria-label="Search beneficiaries" type="search"
                            className="min-h-11 flex-1 rounded-xl border border-gray-300 px-3 text-sm"
                            placeholder="Search beneficiaries" value={search}
                            onChange={event => { setSearch(event.target.value); setBeneficiaryPage(1) }}
                        />
                        <select aria-label="Beneficiary status" value={status}
                            className="min-h-11 rounded-xl border border-gray-300 bg-white px-3 text-sm"
                            onChange={event => { setStatus(event.target.value); setBeneficiaryPage(1) }}>
                            <option value="all">All statuses</option>
                            <option value="active">Active</option>
                            <option value="paused">Paused</option>
                        </select>
                    </div>
                )}
                {query.isPending ? (

                    <div
                        role="status"
                        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
                    >

                        {[1, 2, 3].map(number => (
                            <div
                                key={number}
                                className="h-60 animate-pulse rounded-[20px] bg-gray-100"
                            />
                        ))}

                        <span className="sr-only">
                            Loading destinations...
                        </span>

                    </div>

                ) : query.isError ? (

                    <div className="mx-auto max-w-sm space-y-4 py-12 text-center">

                        <p role="alert">
                            {getApiError(query.error)}
                        </p>

                        <Button onClick={() => query.refetch()}>
                            Try Again
                        </Button>

                    </div>

                ) : !isWallet && items.length === 0 && (search.trim() || status !== 'all' || beneficiaryPage > 1) ? (
                    <div role="status" className="py-10 text-center">
                        <p>No beneficiaries match this selection.</p>
                        <button className="min-h-11 underline" onClick={() => {
                            setSearch('')
                            setStatus('all')
                            setBeneficiaryPage(1)
                        }}>Show all beneficiaries</button>
                    </div>
                ) : items.length === 0 ? (

                    <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 rounded-[20px] border border-dashed border-gray-200 p-6 text-center">

                        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary-light text-primary-dark">
                            <EmptyIcon size={30} />
                        </div>

                        <h2 className="text-lg font-medium">
                            {isWallet
                                ? 'No wallets yet'
                                : 'No beneficiaries yet'}
                        </h2>

                        <p className="max-w-xs text-sm text-text-secondary">
                            {isWallet
                                ? 'Create a wallet to start allocating your salary towards your goals.'
                                : 'Add a beneficiary to automate transfers to your preferred recipients.'}
                        </p>

                        <button
                            type="button"
                            onClick={openCreate}
                            className="flex items-center gap-2 rounded-xl bg-primary-light px-5 py-3 text-sm font-medium text-primary-dark"
                        >
                            <Plus size={18} />
                            {createLabel}
                        </button>

                    </div>

                ) : isWallet ? (

                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                        {items.map(wallet => (

                            <WalletCard
                                key={wallet.id}
                                wallet={wallet}
                                onView={() => openDetails(wallet)}
                            />

                        ))}

                    </div>

                ) : (

                    <>
                    <ul className="ben-list-m lg:hidden" aria-label="Beneficiaries">
                        {items.map(item => (
                            <li key={item.id}>
                                <button type="button" onClick={() => openDetails(item)}>
                                    <span className="min-w-0 flex-1">
                                        <span className="ben-list-m-name">{item.accountName ?? item.name}</span>
                                        <span className="ben-list-m-sub">
                                            {[item.bankName, item.maskedAccountNumber ?? (item.accountNumber ? `******${String(item.accountNumber).slice(-4)}` : null)].filter(Boolean).join(' · ')}
                                        </span>
                                    </span>
                                    <span className={`ben-list-m-status ${item.status === 'active' ? 'is-on' : ''}`}>{item.status ?? 'unknown'}</span>
                                    <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-[#6b6b6b]" />
                                    <span className="sr-only">View details</span>
                                </button>
                            </li>
                        ))}
                    </ul>

                    <div className="hidden lg:block ledger-wrap overflow-x-auto rounded-[20px] border border-navigation-border">
                        <table role="table" className="ledger ledger-700 w-full min-w-[700px] text-left text-sm">

                            <thead className="bg-[#f9f9f9] text-text-secondary">

                                <tr role="row">
                                    {[
                                        'Beneficiary',
                                        'Bank',
                                        'Account Number',
                                        'Category',
                                        'Status',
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

                                {items.map(item => (

                                    <tr role="row" key={item.id}>

                                        <td role="cell" data-label="Beneficiary" className="px-4 py-4">

                                            <div className="flex items-center gap-3">

                                                <div className="rounded-xl bg-primary-light p-3 text-primary-dark">
                                                    <Landmark size={20} />
                                                </div>

                                                <span className="font-medium">
                                                    {item.accountName ?? item.name}
                                                </span>

                                            </div>

                                        </td>

                                        <td role="cell" data-label="Bank" className="px-4 py-4">
                                            {item.bankName ?? '—'}
                                        </td>

                                        <td role="cell" data-label="Account Number" className="px-4 py-4">
                                            {item.maskedAccountNumber ??
                                                (item.accountNumber
                                                    ? `******${String(item.accountNumber).slice(-4)}`
                                                    : '—')}
                                        </td>

                                        <td role="cell" data-label="Category" className="px-4 py-4">
                                            {item.category?.name ??
                                                item.categoryName ??
                                                '—'}
                                        </td>

                                        <td role="cell" data-label="Status" className="px-4 py-4">

                                            <span className={`rounded-full px-3 py-1 text-xs capitalize ${
                                                item.status === 'active'
                                                    ? 'bg-green-50 text-green-800'
                                                    : 'bg-gray-100 text-gray-700'
                                            }`}>
                                                {item.status ?? 'Unknown'}
                                            </span>

                                        </td>

                                        <td role="cell" data-label="Action" className="px-4 py-4">

                                            <button
                                                type="button"
                                                onClick={() => openDetails(item)}
                                                className="flex items-center gap-2 text-sm"
                                            >
                                                View<span className="sr-only"> {item.accountName ?? item.name}</span>
                                                <ChevronRight size={16} />
                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>
                    </>

                )}

                {isWallet && <WalletActivity />}

                {!isWallet && !query.isPending && !query.isError && (

                    <footer className="flex items-center justify-end gap-4 text-sm">

                        <button
                            type="button"
                            disabled={beneficiaryPage <= 1}
                            onClick={() =>
                                setBeneficiaryPage(page => page - 1)
                            }
                            className="rounded-lg bg-gray-100 px-4 py-2 disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <span>{beneficiaryPage}</span>

                        <button
                            type="button"
                            disabled={
                                beneficiaryPage >=
                                (query.data?.pagination?.pages ?? 1)
                            }
                            onClick={() =>
                                setBeneficiaryPage(page => page + 1)
                            }
                            className="rounded-lg bg-gray-100 px-4 py-2 disabled:opacity-40"
                        >
                            Next
                        </button>

                    </footer>

                )}

            </div>


            {modal &&
                ['create', 'edit'].includes(modal.action) &&
                modal.type === 'wallet' && (

                    <WalletForm
                        wallet={modal.item}
                        onSaved={() => setSaved({ type, edit: Boolean(modal.item) })}
                        onClose={closeModal}
                    />

                )}

            {modal &&
                ['create', 'edit'].includes(modal.action) &&
                modal.type === 'beneficiary' && (

                    <BeneficiaryForm
                        beneficiary={modal.item}
                        onSaved={() => setSaved({ type, edit: Boolean(modal.item) })}
                        onClose={closeModal}
                    />

                )}

        </section>
    )
}