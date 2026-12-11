import { canUseFunds, salaryIncome } from '../setup.js'
import { getIncome } from '../salary/salaryService'
import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Link } from 'react-router-dom'

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import {
    Search,
    Play,
    GitBranch,
    Plus,
    ChevronRight,
    ChevronDown,
} from 'lucide-react'

import {
    getSplitRules,
    deleteSplitRule,
    updateSplitRule,
    executeSplit,
} from './splitService'

import {
    extractList,
    getRuleDestinationName,
    calculateAllocation,
} from './splitUtils'

import { getWallets } from '../wallets/walletService'
import { getBeneficiaries } from '../beneficiaries/beneficiaryService'
import { getDashboardSummary } from '../dashboard/dashboardService'

import SplitAllocation from './SplitAllocation'
import SplitRuleForm from './SplitRuleForm'
import { getRuleDestinationId } from './splitUtils'
import SplitHistory from './SplitHistory'

import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'

import formatMoney from '../../utils/formatMoney'
import getApiError from '../../utils/getApiError'

import editIcon from '../../assets/figma/edit.svg'
import pauseIcon from '../../assets/figma/pause.svg'
import trashIcon from '../../assets/figma/trash.svg'
import addIcon from '../../assets/figma/add.svg'

async function fetchAllPages(fetcher) {
    let page = 1
    let pages
    const items = []

    do {
        const response = await fetcher({
            page,
            limit: 50,
        })

        items.push(...extractList(response))

        pages = response?.pagination?.pages ?? 1

        page += 1

    } while (page <= pages)

    return items
}

export default function SplitRulesPage() {
    const queryClient = useQueryClient()

    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('all')
    const [modal, setModal] = useState(null)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [expandedRule, setExpandedRule] = useState(null)
    const [searchParams, setSearchParams] = useSearchParams()
    const { hash } = useLocation()

    const rulesQuery = useQuery({
        queryKey: ['split-rules', 'all'],
        queryFn: () => fetchAllPages(getSplitRules),
    })

    const dashboardQuery = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: getDashboardSummary,
    })

    const walletsQuery = useQuery({
        queryKey: ['wallets'],
        queryFn: getWallets,
    })

    const beneficiariesQuery = useQuery({
        queryKey: ['beneficiaries', 'all'],
        queryFn: () => fetchAllPages(getBeneficiaries),
    })

    const rules = rulesQuery.data ?? []

    const wallets = extractList(walletsQuery.data)

    const beneficiaries = beneficiariesQuery.data ?? []

    const dashboard = dashboardQuery.data

    // Arriving from "Save and Create Split Rule" (PRD FR-09/FR-12/FR-14):
    // preselect the new destination, or open its existing rule, since each
    // destination can have only one rule.
    const requestedType = searchParams.get('destinationType')
    const requestedId = searchParams.get('destinationId')

    const linkedRule = requestedId
        ? rules.find(rule =>
            rule.destinationType === requestedType &&
            getRuleDestinationId(rule) === requestedId)
        : null

    const requestedModal =
        searchParams.get('new') === '1' && requestedId && !rulesQuery.isPending
            ? linkedRule
                ? { type: 'edit', rule: linkedRule, notice: 'This destination already has a split rule. Reconfigure it here.' }
                : { type: 'create', preset: { destinationType: requestedType, destinationId: requestedId } }
            : null

    const formModal = modal ?? requestedModal

    // Arriving from the dashboard's Run Now prompt.
    const pageReady = !rulesQuery.isPending && !dashboardQuery.isPending
    useEffect(() => {
        if (hash !== '#run-now' || !pageReady) return
        const section = document.getElementById('run-now')
        section?.scrollIntoView({ block: 'center' })
        section?.focus({ preventScroll: true })
    }, [hash, pageReady])

    function closeForm() {
        setModal(null)
        if (requestedModal) setSearchParams({}, { replace: true })
    }

    const incomeQuery = useQuery({
        queryKey: ['income'],
        queryFn: getIncome,
        enabled: dashboard != null && dashboard.partition?.baselineSalary == null &&
            dashboard.income?.monthlyAmount == null,
    })

    const salary =
        dashboard?.partition?.baselineSalary ??
        dashboard?.income?.monthlyAmount ??
        salaryIncome(incomeQuery.data)?.monthlyAmount ??
        null

    const canActivate =
        canUseFunds(dashboard) &&
        salary > 0

    const activeRules = rules.filter(
        rule => rule.status === 'active'
    ).sort((a, b) => a.priority - b.priority ||
        Date.parse(a.createdAt) - Date.parse(b.createdAt))

    const allocation = calculateAllocation(activeRules, salary)
    const overLimit = allocation.percentageTotal > 100 ||
        (salary != null && allocation.allocated > salary)

    const canExecute =
        canActivate && !overLimit &&
        activeRules.length > 0 &&
        dashboard?.salaryAccount?.balance > 0

    const visibleRules = rules
        .filter(rule =>
            filter === 'all' || rule.status === filter
        )
        .filter(rule =>
            `${rule.name} ${getRuleDestinationName(rule)}`
                .toLowerCase()
                .includes(search.trim().toLowerCase())
        )
        .sort((first, second) =>
            first.priority - second.priority
        )

    const dependenciesLoading =
        incomeQuery.isLoading ||
        rulesQuery.isPending ||
        walletsQuery.isPending ||
        beneficiariesQuery.isPending ||
        dashboardQuery.isPending

    const dependenciesError =
        rulesQuery.isError ||
        walletsQuery.isError ||
        beneficiariesQuery.isError ||
        dashboardQuery.isError

    async function refresh() {
        await Promise.all(
            [
                'split-rules',
                'split-runs',
                'dashboard',
                'wallets',
                'beneficiaries',
                'transactions',
                'salary-account',
                'setup',
                'notifications',
            ].map(key =>
                queryClient.invalidateQueries({
                    queryKey: [key],
                })
            )
        )
    }

    const mutation = useMutation({
        mutationFn: action => {
            if (action.type === 'execute' && !canExecute) {
                throw new Error('Review your account and rules before running a split.')
            }
            if (action.type === 'delete') {
                return deleteSplitRule(action.rule.id)
            }

            if (action.type === 'status') {
                return updateSplitRule(
                    action.rule.id,
                    { status: action.status }
                )
            }

            if (action.type === 'execute') {
                return executeSplit()
            }

            throw new Error('Unsupported action.')
        },

        onSuccess: async (_, action) => {
            await refresh()
            setModal(null)

            setMessage(
                action.type === 'execute'
                    ? 'Split request accepted. Check execution history for the result.'
                    : 'Split rules updated successfully.'
            )
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    function openModal(data) {
        setError('')
        setMessage('')
        setModal(data)
    }

    function handleStatus(rule) {
        setError('')
        setMessage('')

        const status = rule.status === 'active'
            ? 'paused'
            : 'active'

        if (status === 'active') {
            if (!canActivate) {
                setError(
                    'Complete verification and salary setup before activating rules.'
                )
                return
            }

            const proposedRules = rules.map(item =>
                item.id === rule.id
                    ? { ...item, status: 'active' }
                    : item
            )

            const allocation = calculateAllocation(
                proposedRules,
                salary
            )

            if (
                allocation.percentageTotal > 100 ||
                allocation.allocated > salary
            ) {
                setError(
                    'Activating this rule would exceed your salary allocation limit.'
                )
                return
            }
        }

        openModal({
            type: 'status',
            rule,
            status,
        })
    }

    return (
        <section className="min-h-[calc(100dvh-63px)] bg-[#fbfdff] pb-5">

            <header className="flex flex-wrap items-center justify-between gap-4 py-5 lg:px-9">

                <div>

                    <h1 className="font-display text-2xl leading-8">
                        Split Rules
                    </h1>

                    <div className="mt-2 flex gap-2 text-sm">

                        <Link
                            to="/dashboard"
                            className="font-medium text-[#0876b9]"
                        >
                            Dashboard
                        </Link>

                        <span className="text-[#bec2cc]">/</span>

                        <span className="text-[#727a90]">
                            Split Rules
                        </span>

                    </div>

                </div>

                <button
                    type="button"
                    disabled={
                        dependenciesLoading ||
                        dependenciesError
                    }
                    onClick={() => openModal({ type: 'create' })}
                    className="hidden lg:flex h-[60px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-dark disabled:opacity-50"
                >

                    <img src={addIcon} alt="" />

                    Add New Rule

                </button>

            </header>
            {overLimit && (
                <p role="alert" className="mx-5 mb-4 rounded-xl bg-amber-50 p-4 text-amber-950">
                    Active rules exceed your current salary. Reduce or pause a rule before running a split.
                </p>
            )}
            {incomeQuery.isError && salary == null && (
                <p role="alert" className="mx-5 mb-4 text-red-700">
                    Could not load income. <button className="underline" onClick={() => incomeQuery.refetch()}>Retry</button>
                </p>
            )}

            <div className="split-shell space-y-4 lg:rounded-[32px] lg:border lg:border-navigation-border lg:bg-white lg:p-4 lg:mx-5">

                {dashboardQuery.isPending ? (

                    <div className="h-48 animate-pulse rounded-[20px] bg-gray-100" />

                ) : dashboardQuery.isError ? (

                    <button
                        onClick={() => dashboardQuery.refetch()}
                        className="p-5 text-red-700"
                    >
                        Unable to load salary overview. Retry
                    </button>

                ) : (

                    <SplitAllocation
                        rules={rules}
                        salary={salary}
                    />

                )}

                {dependenciesError && (

                    <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">

                        Unable to load all rule configuration data.

                        <button
                            onClick={() => {
                                rulesQuery.refetch()
                                dashboardQuery.refetch()
                                walletsQuery.refetch()
                                beneficiariesQuery.refetch()
                            }}
                            className="ml-2 underline"
                        >
                            Retry
                        </button>

                    </div>

                )}

                {error && !modal && (

                    <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </p>

                )}

                {message && (

                    <p role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
                        {message}
                    </p>

                )}

                {/* Mobile rules list, Figma App Design / Split Rules (6334:11769) */}
                <section className="split-rules-m lg:hidden" aria-labelledby="split-rules-m-title">
                    <h2 id="split-rules-m-title">Salary Rules</h2>
                    <div className="split-rules-m-bar">
                        <div className="m-history-tabs" role="group" aria-label="Rule status">
                            {['all', 'active', 'paused'].map(status => (
                                <button
                                    key={status}
                                    type="button"
                                    aria-pressed={filter === status}
                                    onClick={() => setFilter(status)}
                                    className="capitalize"
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            className="m-history-export"
                            disabled={dependenciesLoading || dependenciesError}
                            onClick={() => openModal({ type: 'create' })}
                        >
                            <Plus size={16} aria-hidden="true" />
                            Add New Rule
                        </button>
                    </div>

                    {rulesQuery.isPending ? (
                        <p role="status" className="m-history-empty">Loading split rules…</p>
                    ) : rulesQuery.isError ? (
                        <div className="m-history-empty">
                            <p className="text-red-700">{getApiError(rulesQuery.error)}</p>
                            <button type="button" className="mt-3 underline" onClick={() => rulesQuery.refetch()}>Retry</button>
                        </div>
                    ) : visibleRules.length === 0 ? (
                        <div className="m-history-empty">
                            <p className="font-medium text-charcoal">
                                {rules.length === 0 ? 'No split rules yet' : 'No rules match this filter'}
                            </p>
                            <p className="mt-2">
                                {rules.length === 0
                                    ? 'Create a rule to automate your salary allocation.'
                                    : 'Try another status.'}
                            </p>
                        </div>
                    ) : (
                        <ul className="split-rules-m-list">
                            {visibleRules.map(rule => {
                                const open = expandedRule === rule.id
                                return (
                                    <li key={rule.id}>
                                        <button
                                            type="button"
                                            className="split-rules-m-row"
                                            aria-expanded={open}
                                            aria-controls={`rule-actions-${rule.id}`}
                                            onClick={() => setExpandedRule(open ? null : rule.id)}
                                        >
                                            <span className="min-w-0 flex-1">
                                                <span className="split-rules-m-name">{rule.name}</span>
                                                <span className="split-rules-m-sub">
                                                    {getRuleDestinationName(rule)} · Priority {rule.priority} · <span className="capitalize">{rule.status}</span>
                                                </span>
                                            </span>
                                            <span className="split-rules-m-badge">
                                                {rule.method === 'fixed'
                                                    ? `Fixed ${formatMoney(rule.value)}`
                                                    : `${rule.value}%`}
                                            </span>
                                            {open
                                                ? <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-[#6b6b6b]" />
                                                : <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-[#6b6b6b]" />}
                                        </button>
                                        {open && (
                                            <div id={`rule-actions-${rule.id}`} className="split-rules-m-actions">
                                                <button type="button" disabled={dependenciesError || dependenciesLoading} onClick={() => openModal({ type: 'edit', rule })}>
                                                    Edit
                                                </button>
                                                <button type="button" disabled={mutation.isPending} onClick={() => handleStatus(rule)}>
                                                    {rule.status === 'active' ? 'Pause' : 'Activate'}
                                                </button>
                                                <button type="button" className="text-red-700" disabled={mutation.isPending} onClick={() => openModal({ type: 'delete', rule })}>
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </section>

                <section className="hidden lg:block space-y-[10px] rounded-[24px] border border-navigation-border bg-[#f9f9f9] p-2">

                    <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-2">

                        <h2 className="text-lg">
                            All Salary Rules
                        </h2>

                        <div className="flex flex-wrap items-center gap-3">

                            <label className="flex h-10 items-center gap-3 rounded-xl border border-navigation-border px-[14px]">

                                <Search size={20} />

                                <input
                                    aria-label="Search split rules"
                                    value={search}
                                    onChange={event =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search"
                                    className="w-24 bg-transparent text-sm"
                                />

                            </label>

                            <div className="flex flex-wrap rounded-xl border border-navigation-border bg-[#eeeeee] p-1">

                                {['all', 'active', 'paused'].map(status => (

                                    <button
                                        key={status}
                                        type="button"
                                        aria-pressed={filter === status}
                                        onClick={() => setFilter(status)}
                                        className={`rounded-lg px-3 py-2 text-xs capitalize ${
                                            filter === status
                                                ? 'bg-white'
                                                : ''
                                        }`}
                                    >
                                        {status}
                                    </button>

                                ))}

                            </div>

                        </div>

                    </header>

                    <div className="ledger-wrap overflow-x-auto rounded-[20px] border border-navigation-border bg-white">
                        <table role="table" className="ledger ledger-900 w-full min-w-[900px] text-left text-sm">

                            <thead className="border-b border-gray-200 text-xs text-text-secondary">

                                <tr role="row">

                                    {[
                                        'Rule Name',
                                        'Destination',
                                        'Method',
                                        'Priority',
                                        'Date Created',
                                        'Allocated This Month',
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

                                {rulesQuery.isPending ? (

                                    <tr role="row">
                                        <td role="cell" colSpan={7} className="p-12 text-center">
                                            Loading split rules...
                                        </td>
                                    </tr>

                                ) : rulesQuery.isError ? (

                                    <tr role="row">
                                        <td role="cell" colSpan={7} className="p-12 text-center">

                                            <button
                                                onClick={() => rulesQuery.refetch()}
                                                className="text-red-700"
                                            >
                                                Unable to load rules. Retry
                                            </button>

                                        </td>
                                    </tr>

                                ) : visibleRules.length === 0 ? (

                                    <tr role="row">

                                        <td role="cell" colSpan={7} className="p-12 text-center">

                                            <div className="flex flex-col items-center gap-3">

                                                <div className="rounded-2xl bg-primary-light p-4 text-primary-dark">
                                                    <GitBranch size={28} />
                                                </div>

                                                <p className="font-medium">
                                                    No split rules found
                                                </p>

                                                <p className="text-text-secondary">
                                                    Create a rule to automate your salary allocation.
                                                </p>

                                                <button
                                                    disabled={
                                                        dependenciesLoading ||
                                                        dependenciesError
                                                    }
                                                    onClick={() => openModal({
                                                        type: 'create',
                                                    })}
                                                    className="rounded-xl bg-primary-light px-4 py-3 text-primary-dark disabled:opacity-50"
                                                >
                                                    Add New Rule
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ) : visibleRules.map(rule => (

                                    <tr role="row" key={rule.id}>

                                        <td role="cell" data-label="Rule Name" className="px-4 py-4">

                                            <p className="font-medium">
                                                {rule.name}
                                            </p>

                                            <span className={`text-xs capitalize ${
                                                rule.status === 'active'
                                                    ? 'text-green-700'
                                                    : 'text-text-muted'
                                            }`}>
                                                {rule.status}
                                            </span>

                                        </td>

                                        <td role="cell" data-label="Destination" className="px-4 py-4">
                                            {getRuleDestinationName(rule)}
                                        </td>

                                        <td role="cell" data-label="Method" className="px-4 py-4">

                                            {rule.method === 'fixed'
                                                ? formatMoney(rule.value)
                                                : `${rule.value}%`}

                                        </td>

                                        <td role="cell" data-label="Priority" className="px-4 py-4">
                                            {rule.priority}
                                        </td>

                                        <td role="cell" data-label="Date Created" className="px-4 py-4 whitespace-nowrap">

                                            {rule.createdAt
                                                ? new Date(rule.createdAt)
                                                    .toLocaleDateString('en-GB')
                                                : '—'}

                                        </td>

                                        <td role="cell" data-label="Allocated This Month" className="px-4 py-4 font-medium">

                                            {formatMoney(
                                                rule.allocatedThisMonth ??
                                                rule.allocatedAmountThisMonth
                                            )}

                                        </td>

                                        <td role="cell" data-label="Action" className="px-4 py-4">

                                            <div className="flex items-center gap-3">

                                                <button
                                                    type="button"
                                                    disabled={mutation.isPending}
                                                    aria-label={
                                                        rule.status === 'active'
                                                            ? `Pause ${rule.name}`
                                                            : `Activate ${rule.name}`
                                                    }
                                                    onClick={() => handleStatus(rule)}
                                                >

                                                    {rule.status === 'active'
                                                        ? <img src={pauseIcon} alt="" />
                                                        : <Play size={20} />}

                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={dependenciesError || dependenciesLoading}
                                                    aria-label={`Edit ${rule.name}`}
                                                    onClick={() => openModal({
                                                        type: 'edit',
                                                        rule,
                                                    })}
                                                >
                                                    <img src={editIcon} alt="" />
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={mutation.isPending}
                                                    aria-label={`Delete ${rule.name}`}
                                                    onClick={() => openModal({
                                                        type: 'delete',
                                                        rule,
                                                    })}
                                                >
                                                    <img src={trashIcon} alt="" />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    <p className="px-3 py-2 text-xs text-[#696969]">
                        Showing {visibleRules.length} of {rules.length} salary rules
                    </p>

                </section>

                <section id="run-now" tabIndex={-1} className="scroll-mt-24 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-navigation-border p-5">

                    <div>

                        <h2 className="font-medium">
                            Run Salary Split
                        </h2>

                        <p className="mt-2 text-sm text-text-secondary">
                            Execute active rules using eligible salary funds.
                        </p>

                        {!canExecute && (

                            <p className="mt-2 text-xs text-text-muted">
                                Requires an eligible salary account,
                                available funds and active rules.
                            </p>

                        )}

                    </div>

                    <button
                        type="button"
                        disabled={
                            !canExecute ||
                            mutation.isPending ||
                            dependenciesLoading ||
                            dependenciesError
                        }
                        onClick={() => openModal({
                            type: 'execute',
                        })}
                        className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-dark disabled:opacity-40"
                    >
                        <Play size={18} />
                        Run Now
                    </button>

                </section>

                <SplitHistory />

            </div>

            {formModal &&
                ['create', 'edit'].includes(formModal.type) && (

                    <SplitRuleForm
                        onSaved={() => setMessage(formModal.rule ? 'Split rule updated.' : 'Split rule saved.')}
                        rule={formModal.rule}
                        preset={formModal.preset}
                        notice={formModal.notice}
                        rules={rules}
                        wallets={wallets}
                        beneficiaries={beneficiaries}
                        salary={salary}
                        canActivate={canActivate}
                        onClose={closeForm}
                    />

                )}

            {modal &&
                ['delete', 'status', 'execute'].includes(modal.type) && (

                    <Modal
                        title={
                            modal.type === 'delete'
                                ? 'Delete Split Rule'
                                : modal.type === 'execute'
                                    ? 'Confirm Salary Split'
                                    : 'Update Rule Status'
                        }
                        onClose={() => setModal(null)}
                        busy={mutation.isPending}
                    >

                        <div className="space-y-5">

                            <p className="text-sm text-text-secondary">

                                {modal.type === 'delete'
                                    ? `Delete "${modal.rule.name}"? This action cannot be undone.`
                                    : modal.type === 'execute'
                                        ? 'Your active rules will be executed against eligible funds. The backend determines the actual allocations and execution results.'
                                        : `Change "${modal.rule.name}" to ${modal.status}?`}

                            </p>

                            {modal.type === 'execute' && (

                                <div className="space-y-3 rounded-xl bg-primary-light p-4 text-sm">

                                    <p>
                                        Salary account balance: {
                                            formatMoney(
                                                dashboard?.salaryAccount?.balance
                                            )
                                        }
                                    </p>

                                    <p>
                                        Active rules: {activeRules.length}
                                    </p>

                                    <ol className="divide-y divide-slate-300">
                                        {activeRules.map(rule => (
                                            <li key={rule.id} className="flex flex-wrap justify-between gap-2 py-2">
                                                <span>{rule.priority}. {getRuleDestinationName(rule)}</span>
                                                <strong>{rule.method === 'fixed' ? formatMoney(rule.value) : rule.value + '%'}</strong>
                                            </li>
                                        ))}
                                    </ol>
                                    <p>
                                        Rules execute in priority order.
                                        Actual allocations depend on
                                        available eligible funds.
                                    </p>

                                </div>

                            )}

                            {error && (

                                <p role="alert" className="text-sm text-red-700">
                                    {error}
                                </p>

                            )}

                            <div className="grid grid-cols-2 gap-3">

                                <Button
                                    variant="outline"
                                    disabled={mutation.isPending}
                                    onClick={() => setModal(null)}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    isLoading={mutation.isPending}
                                    disabled={modal.type === 'execute' && (!canExecute || dependenciesLoading || dependenciesError)}
                                    onClick={() => mutation.mutate(modal)}
                                    className={
                                        modal.type === 'delete'
                                            ? 'bg-red-700 text-white'
                                            : ''
                                    }
                                >
                                    Confirm
                                </Button>

                            </div>

                        </div>

                    </Modal>

                )}

        </section>
    )
}