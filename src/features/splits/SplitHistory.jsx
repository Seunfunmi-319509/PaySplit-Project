import { runBreakdown } from '../setup.js'
import TransactionDetails from '../transactions/TransactionDetails'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import {
    getSplitRuns,
    getSplitRun,
} from './splitService'

import { extractList } from './splitUtils'

import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'

import formatMoney from '../../utils/formatMoney'
import getApiError from '../../utils/getApiError'

export default function SplitHistory() {
    const [receipt, setReceipt] = useState(null)
    const [selectedId, setSelectedId] = useState(null)
    const [page, setPage] = useState(1)

    const historyQuery = useQuery({
        queryKey: ['split-runs', page],
        queryFn: () => getSplitRuns({
            page,
            limit: 10,
        }),
    })

    const detailQuery = useQuery({
        queryKey: ['split-runs', 'detail', selectedId],
        queryFn: () => getSplitRun(selectedId),
        enabled: Boolean(selectedId),
    })

    const runs = extractList(historyQuery.data)

    const { detail, allocations, transactions, skipped } = runBreakdown(detailQuery.data)

    return (
        <section className="rounded-[24px] border border-navigation-border bg-[#f9f9f9] p-2">

            <div className="flex flex-wrap items-center justify-between gap-2 px-4">
                <h2 className="py-3 text-lg">Split Execution History</h2>
                <button className="min-h-11 text-sm underline" disabled={historyQuery.isFetching}
                    onClick={() => historyQuery.refetch()}>
                    {historyQuery.isFetching ? 'Refreshing…' : 'Refresh history'}
                </button>
            </div>

            <div className="ledger-wrap overflow-x-auto rounded-[20px] border border-navigation-border bg-white">
                <table role="table" className="ledger ledger-600 w-full min-w-[600px] text-left text-sm">

                    <thead className="border-b border-gray-200 text-text-secondary">

                        <tr role="row">

                            {[
                                'Date',
                                'Reference',
                                'Allocated',
                                'Status',
                                'Action',
                            ].map(label => (

                                <th role="columnheader"
                                    key={label}
                                    scope="col"
                                    className="p-4 font-normal"
                                >
                                    {label}
                                </th>

                            ))}

                        </tr>

                    </thead>

                    <tbody className="divide-y divide-gray-200">

                        {historyQuery.isPending ? (

                            <tr role="row">
                                <td role="cell" colSpan={5} className="p-10 text-center">
                                    Loading split history...
                                </td>
                            </tr>

                        ) : historyQuery.isError ? (

                            <tr role="row">
                                <td role="cell" colSpan={5} className="p-10 text-center">

                                    <button
                                        onClick={() => historyQuery.refetch()}
                                        className="text-red-700"
                                    >
                                        Unable to load history. Retry
                                    </button>

                                </td>
                            </tr>

                        ) : runs.length === 0 ? (

                            <tr role="row">
                                <td role="cell" colSpan={5} className="p-10 text-center">

                                    <p className="font-medium">
                                        No split executions yet
                                    </p>

                                    <p className="mt-2 text-text-secondary">
                                        Your salary split history will appear here.
                                    </p>

                                </td>
                            </tr>

                        ) : runs.map(run => (

                            <tr role="row" key={run.id}>

                                <td role="cell" data-label="Date" className="p-4">
                                    {run.createdAt
                                        ? new Date(run.createdAt)
                                            .toLocaleDateString('en-GB')
                                        : '—'}
                                </td>

                                <td role="cell" data-label="Reference" className="p-4">
                                    {run.reference ?? '—'}
                                </td>

                                <td role="cell" data-label="Allocated" className="p-4">
                                    {formatMoney(
                                        run.totalAllocated ??
                                        run.allocatedAmount
                                    )}
                                </td>

                                <td role="cell" data-label="Status" className="p-4 capitalize">
                                    {run.status?.replaceAll('_', ' ')}
                                </td>

                                <td role="cell" data-label="Action" className="p-4">

                                    <button
                                        onClick={() => setSelectedId(run.id)}
                                        className="text-[#0876b9] underline"
                                    >
                                        View Details
                                    </button>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            <div className="flex justify-end gap-3 p-3 text-sm">

                <button
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                    className="rounded-lg bg-white px-3 py-2 disabled:opacity-40"
                >
                    Previous
                </button>

                <span className="py-2">{page}</span>

                <button
                    disabled={
                        page >= (
                            historyQuery.data?.pagination?.pages ?? 1
                        )
                    }
                    onClick={() => setPage(page + 1)}
                    className="rounded-lg bg-white px-3 py-2 disabled:opacity-40"
                >
                    Next
                </button>

            </div>

            {receipt && <TransactionDetails id={receipt} onClose={() => setReceipt(null)} />}
            {selectedId && !receipt && (

                <Modal
                    title="Split Execution Details"
                    onClose={() => setSelectedId(null)}
                >

                    {detailQuery.isPending ? (

                        <p>Loading details...</p>

                    ) : detailQuery.isError ? (

                        <div className="space-y-4">

                            <p role="alert">
                                {getApiError(detailQuery.error)}
                            </p>

                            <Button onClick={() => detailQuery.refetch()}>
                                Retry
                            </Button>

                        </div>

                    ) : (

                        <div className="space-y-5">

                            <div className="space-y-3 rounded-xl bg-primary-light p-4 text-sm">

                                {[
                                    ['Reference', detail?.reference],
                                    ['Execution date', detail?.createdAt && new Date(detail.createdAt).toLocaleString('en-NG')],
                                    ['Status', detail?.status],
                                    ['Wallets', formatMoney(detail?.totalToWallets ?? detail?.toWallets)],
                                    ['Beneficiaries', formatMoney(detail?.totalToBeneficiaries ?? detail?.toBeneficiaries)],
                                    [
                                        'Salary amount',
                                        formatMoney(
                                            detail?.salaryAmount ??
                                            detail?.baselineAmount
                                        ),
                                    ],
                                    [
                                        'Total allocated',
                                        formatMoney(
                                            detail?.totalAllocated ??
                                            detail?.allocatedAmount
                                        ),
                                    ],
                                    [
                                        'Remaining',
                                        formatMoney(
                                            detail?.remainingAmount
                                        ),
                                    ],
                                ].map(([label, value]) => (

                                    <div
                                        key={label}
                                        className="flex justify-between gap-3"
                                    >
                                        <span>{label}</span>
                                        <span className="font-medium capitalize">
                                            {value ?? '—'}
                                        </span>
                                    </div>

                                ))}

                            </div>

                            <h3 className="font-medium">
                                Allocation Breakdown
                            </h3>

                            {transactions.map((tx, index) => (
                                <article key={tx.id ?? index} className="space-y-2 rounded-xl border border-gray-200 p-4 text-sm">
                                    <p className="font-semibold">{tx.ruleName ?? tx.splitRule?.name ?? tx.description ?? tx.reference}</p>
                                    <p>{tx.destinationName ?? tx.destination?.name}</p>
                                    {tx.priority != null && <p>Priority {tx.priority}</p>}
                                    <p>{formatMoney(tx.amount ?? tx.signedAmount)} · {tx.status ?? 'Status unavailable'}</p>
                                    {tx.failureReason && <p>{tx.failureReason}</p>}
                                    {tx.id && <button className="min-h-10 underline" onClick={() => setReceipt(tx.id)}>View transaction</button>}
                                </article>
                            ))}
                            {skipped.length > 0 && <h3 className="font-semibold">Skipped rules</h3>}
                            {skipped.map((rule, index) => (
                                <p key={rule.id ?? index} className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
                                    {rule.ruleName ?? rule.name ?? rule.destinationName ?? 'Rule'} — {rule.skipReason ?? rule.reason ?? 'No reason provided'}
                                </p>
                            ))}
                            {!transactions.length && !skipped.length && !allocations.length ? (

                                <p className="text-sm text-text-secondary">
                                    No allocation breakdown returned.
                                </p>

                            ) : allocations.map((item, index) => (

                                <article
                                    key={item.id ?? index}
                                    className="space-y-2 rounded-xl border border-gray-200 p-4 text-sm"
                                >

                                    <p className="font-medium">
                                        {item.ruleName ??
                                            item.destinationName ??
                                            'Allocation'}
                                    </p>

                                    <p>
                                        {item.priority != null && <span className="block">Priority {item.priority}</span>}
                                        {item.ruleName && item.destinationName && <span className="block">{item.destinationName}</span>}
                                        Requested: {
                                            formatMoney(item.requestedAmount)
                                        }
                                    </p>

                                    <p>
                                        Allocated: {
                                            formatMoney(
                                                item.actualAmount ??
                                                item.allocatedAmount
                                            )
                                        }
                                    </p>

                                    <p className="capitalize">
                                        Status: {item.status}
                                    </p>

                                    {item.transactionId && (
                                        <button className="min-h-10 underline" onClick={() => setReceipt(item.transactionId)}>View transaction</button>
                                    )}
                                    {item.skipReason && (

                                        <p className="text-amber-800">
                                            {item.skipReason}
                                        </p>

                                    )}

                                </article>

                            ))}

                        </div>

                    )}

                </Modal>

            )}

        </section>
    )
}