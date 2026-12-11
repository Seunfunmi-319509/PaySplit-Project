import { useQuery } from '@tanstack/react-query'
import { Printer } from 'lucide-react'

import { getTransaction } from './transactionService'

import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'

import TransactionStatus from './TransactionStatus'

import formatMoney from '../../utils/formatMoney'
import getApiError from '../../utils/getApiError'

export default function TransactionDetails({
    id,
    onClose,
}) {
    const query = useQuery({
        queryKey: ['transactions', 'detail', id],
        queryFn: () => getTransaction(id),
    })

    const transaction =
        query.data?.transaction ??
        query.data?.data ??
        query.data

    const successful = ['success', 'successful'].includes(
        transaction?.status
    )

    const fields = [
        ['Split rule', transaction?.splitRule?.name ?? transaction?.ruleName ?? transaction?.splitRuleId],
        ['Split execution', transaction?.splitRun?.reference ?? transaction?.splitRunId],
        [
            'Transaction reference',
            transaction?.reference,
        ],
        [
            'Description',
            transaction?.description,
        ],
        [
            'Transaction type',
            transaction?.type,
        ],
        [
            'Source',
            transaction?.source?.name ??
            transaction?.sourceName,
        ],
        [
            'Destination',
            transaction?.destination?.name ??
            transaction?.destinationName,
        ],
        [
            'Category',
            transaction?.category?.name ??
            transaction?.categoryName,
        ],
        [
            'Date',
            transaction?.createdAt
                ? new Date(transaction.createdAt)
                    .toLocaleString('en-GB')
                : null,
        ],
        [
            'Fees',
            formatMoney(transaction?.fee),
        ],
        [
            'Provider reference',
            transaction?.providerReference,
        ],
    ]

    return (
        <Modal
            title={successful ? "Transaction receipt" : "Transaction details"}
            onClose={onClose}
        >
            {query.isPending ? (

                <p role="status" className="py-10 text-center">
                    Loading transaction...
                </p>

            ) : query.isError ? (

                <div className="space-y-4">

                    <p role="alert" className="text-red-700">
                        {getApiError(query.error)}
                    </p>

                    <Button onClick={() => query.refetch()}>
                        Retry
                    </Button>

                </div>

            ) : (

                <div className="space-y-5">

                    <div className="rounded-[20px] bg-primary-light p-6 text-center">

                        <p className="text-sm text-text-secondary">
                            Transaction Amount
                        </p>

                        <p className="my-3 text-3xl font-semibold">
                            {formatMoney(
                                transaction?.signedAmount ??
                                transaction?.amount
                            )}
                        </p>

                        <TransactionStatus
                            status={transaction?.status}
                        />

                    </div>

                    <div className="divide-y divide-gray-100">

                        {fields.map(([label, value]) => (

                            <div
                                key={label}
                                className="flex justify-between gap-4 py-3 text-sm"
                            >

                                <span className="text-text-secondary">
                                    {label}
                                </span>

                                <span className="break-all text-right font-medium">
                                    {value ?? '—'}
                                </span>

                            </div>

                        ))}

                    </div>

                    {!successful && (
                        <button type="button" disabled={query.isFetching}
                            onClick={() => query.refetch()} className="min-h-11 text-sm underline">
                            {query.isFetching ? 'Refreshing…' : 'Refresh transaction status'}
                        </button>
                    )}
                    {transaction?.failureReason && (

                        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {transaction.failureReason}
                        </p>

                    )}

                    {successful && (

                        <Button
                            className="print:hidden"
                            onClick={() => window.print()}
                        >
                            <Printer size={18} />
                            Print / Save as PDF
                        </Button>

                    )}

                </div>

            )}

        </Modal>
    )
}