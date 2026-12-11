import { useQuery } from '@tanstack/react-query'

import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import formatMoney from '../../utils/formatMoney'
import getApiError from '../../utils/getApiError'
import { getSplitRule } from './splitService'
import { getRuleDestinationName } from './splitUtils'

// Rule details: Figma App Design / Salary Rules - Details (6501:16077),
// plus the PRD FR-17 fields (priority, status, execution history).

function formatDate(value) {
    return value
        ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos' })
        : '—'
}

export default function RuleDetails({ rule: listed, busy, onClose, onEdit, onToggle, onDelete }) {
    const query = useQuery({
        queryKey: ['split-rules', listed.id],
        queryFn: () => getSplitRule(listed.id),
    })

    const rule = { ...listed, ...(query.data?.rule ?? query.data ?? {}) }
    const allocated = rule.allocatedThisMonth ?? rule.allocatedAmountThisMonth
    const executions = rule.executions ?? rule.history ?? rule.recentExecutions ?? []

    const facts = [
        ['Rule Name', rule.name],
        ['Destination', `${getRuleDestinationName(rule)} (${rule.destinationType === 'wallet' ? 'Wallet' : 'Beneficiary'})`],
        ['Method', rule.method === 'fixed' ? `Fixed ${formatMoney(rule.value)}` : `${rule.value}% of salary`],
        ['Priority', rule.priority],
        ['Status', <span key="s" className="capitalize">{rule.status ?? '—'}</span>],
        ['Created', formatDate(rule.createdAt)],
        ['Last Modified', formatDate(rule.updatedAt ?? rule.createdAt)],
    ]

    return (
        <Modal title="Details" onClose={onClose} busy={busy} variant="page">
            <div className="space-y-5">
                <section className="rule-detail-card" aria-label="Rule summary">
                    <span className="rule-detail-method">
                        {rule.method === 'fixed' ? 'Fixed Amount' : 'Percentage'}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                        <strong className="rule-detail-amount">
                            {allocated != null ? formatMoney(allocated) : '—'}
                        </strong>
                        <span className="rule-detail-chip">Allocated this month</span>
                    </div>
                    <dl className="rule-detail-facts">
                        {facts.map(([label, value]) => (
                            <div key={label}>
                                <dt>{label}</dt>
                                <dd>{value ?? '—'}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                {query.isError && (
                    <p role="alert" className="text-sm text-red-700">
                        Showing saved details. Latest details could not load: {getApiError(query.error)}{' '}
                        <button type="button" className="underline" onClick={() => query.refetch()}>Retry</button>
                    </p>
                )}

                <section aria-labelledby="rule-history-title">
                    <h3 id="rule-history-title" className="dest-detail-heading">Execution History</h3>
                    {executions.length === 0 ? (
                        <p className="rounded-xl bg-white p-4 text-sm text-text-secondary">
                            {query.isPending
                                ? 'Loading…'
                                : 'No runs recorded for this rule yet. Each salary split is listed under Split Execution History on this page.'}
                        </p>
                    ) : (
                        <ul className="grid gap-2 rounded-xl bg-white p-3">
                            {executions.map((run, index) => (
                                <li key={run.id ?? index} className="flex items-center justify-between gap-3 text-sm">
                                    <span>{formatDate(run.executedAt ?? run.createdAt)}</span>
                                    <span className="font-medium">{formatMoney(run.actualAmount ?? run.amount)}</span>
                                    <span className="capitalize text-text-secondary">
                                        {String(run.status ?? '—').replaceAll('_', ' ')}
                                        {run.reason ? ` · ${run.reason}` : ''}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <div className="grid grid-cols-3 gap-2">
                    <Button variant="outline" disabled={busy} onClick={() => onEdit(rule)}>Edit</Button>
                    <Button variant="secondary" disabled={busy} onClick={() => onToggle(rule)}>
                        {rule.status === 'active' ? 'Pause' : 'Activate'}
                    </Button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => onDelete(rule)}
                        className="min-h-[50px] rounded-control border border-red-700 text-sm font-medium text-red-700 disabled:opacity-50"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </Modal>
    )
}
