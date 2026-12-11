import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import {
    createSplitRule,
    updateSplitRule,
} from './splitService'

import {
    calculateAllocation,
    calculateRuleAmount,
    getRuleDestinationId,
} from './splitUtils'

import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'

import formatMoney from '../../utils/formatMoney'
import moneyToMinorUnits from '../../utils/moneyToMinorUnits'
import getApiError from '../../utils/getApiError'

import walletIcon from '../../assets/figma/split-wallet.svg'
import beneficiaryIcon from '../../assets/figma/split-beneficiary.svg'

const fieldClass =
    'mt-[6px] w-full h-[60px] rounded-xl border border-[#d0d5dd] bg-white px-[14px] text-base shadow-sm'

export default function SplitRuleForm({
    rule,
    preset,
    notice,
    rules,
    wallets,
    beneficiaries,
    salary,
    canActivate,
    onClose,
    onSaved,
}) {
    const queryClient = useQueryClient()

    const [name, setName] = useState(rule?.name ?? '')

    const [priority, setPriority] = useState(
        rule?.priority ?? 10
    )

    const [destinationType, setDestinationType] = useState(
        rule?.destinationType ?? preset?.destinationType ?? 'wallet'
    )

    const [destinationId, setDestinationId] = useState(
        rule ? getRuleDestinationId(rule) ?? '' : preset?.destinationId ?? ''
    )

    const [method, setMethod] = useState(
        rule?.method ?? 'fixed'
    )

    const [value, setValue] = useState(
        rule
            ? String(
                rule.method === 'fixed'
                    ? rule.value / 100
                    : rule.value
            )
            : ''
    )

    const [error, setError] = useState('')
    const [review, setReview] = useState(null)

    const destinations = destinationType === 'wallet'
        ? wallets
        : beneficiaries

    const availableDestinations = destinations.filter(
        destination =>
            !rules.some(existing =>
                existing.id !== rule?.id &&
                existing.destinationType === destinationType &&
                getRuleDestinationId(existing) === destination.id
            )
    )

    const mutation = useMutation({
        mutationFn: data =>
            rule
                ? updateSplitRule(rule.id, data)
                : createSplitRule(data),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['split-rules'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['wallets'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['beneficiaries'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['setup'],
                }),
            ])

            onSaved?.()
            onClose()
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    function handleReview(event) {
        event.preventDefault()
        setError('')

        try {
            if (!name.trim()) {
                throw new Error('Enter a rule name.')
            }

            if (!destinationId) {
                throw new Error('Select a destination.')
            }

            if (!availableDestinations.some(
                item => item.id === destinationId
            )) {
                throw new Error(
                    'This destination already has a split rule or is unavailable.'
                )
            }

            if (
                !Number.isInteger(Number(priority)) ||
                Number(priority) < 1 ||
                Number(priority) > 10
            ) {
                throw new Error(
                    'Priority must be between 1 and 10.'
                )
            }

            let allocationValue

            if (method === 'fixed') {
                allocationValue = moneyToMinorUnits(value)

                if (allocationValue <= 0) {
                    throw new Error(
                        'Enter an amount greater than zero.'
                    )
                }
            } else {
                if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) {
                    throw new Error(
                        'Enter a valid percentage with at most two decimal places.'
                    )
                }

                allocationValue = Number(value)

                if (
                    allocationValue <= 0 ||
                    allocationValue > 100
                ) {
                    throw new Error(
                        'Percentage must be greater than 0 and at most 100.'
                    )
                }
            }

            const status = rule?.status === 'paused' ||
                !canActivate
                ? 'paused'
                : 'active'

            const data = {
                name: name.trim(),
                priority: Number(priority),
                destinationType,
                method,
                value: allocationValue,
                status,
                ...(destinationType === 'wallet'
                    ? { walletId: destinationId }
                    : { beneficiaryId: destinationId }),
            }

            const proposedRules = [
                ...rules.filter(item => item.id !== rule?.id),
                {
                    ...data,
                    status: 'active',
                },
            ]

            const allocation = calculateAllocation(
                proposedRules,
                salary
            )

            if (allocation.percentageTotal > 100) {
                throw new Error(
                    'Total percentage allocations cannot exceed 100%.'
                )
            }

            if (
                salary != null &&
                allocation.allocated > salary
            ) {
                throw new Error(
                    'Total allocation exceeds your monthly salary.'
                )
            }

            setReview(data)

        } catch (validationError) {
            setError(validationError.message)
        }
    }

    const selectedDestination = destinations.find(
        item => item.id === destinationId
    )

    return (
        <Modal
            title={rule ? 'Edit Split Rule' : 'Create Split Rule'}
            description="Configure automatic distribution of incoming funds."
            onClose={onClose}
            busy={mutation.isPending}
        >
            {review ? (

                <div className="space-y-5">

                    <h3 className="text-lg font-medium">
                        Review Split Rule
                    </h3>

                    <div className="space-y-4 rounded-2xl bg-primary-light p-5 text-sm">

                        {[
                            ['Rule name', review.name],
                            [
                                'Destination',
                                selectedDestination?.name ??
                                selectedDestination?.accountName,
                            ],
                            ['Category', selectedDestination?.category?.name ?? selectedDestination?.categoryName ?? '—'],
                            ['Method', review.method === 'fixed' ? 'Fixed amount' : 'Percentage'],
                            ['Priority', review.priority],
                            [
                                'Allocation',
                                review.method === 'fixed'
                                    ? formatMoney(review.value)
                                    : `${review.value}%`,
                            ],
                            [
                                'Estimated allocation',
                                formatMoney(
                                    calculateRuleAmount(review, salary)
                                ),
                            ],
                            ['Status', review.status],
                        ].map(([label, content]) => (

                            <div
                                key={label}
                                className="flex justify-between gap-4"
                            >
                                <span className="text-text-secondary">
                                    {label}
                                </span>

                                <span className="text-right font-medium capitalize">
                                    {content}
                                </span>
                            </div>

                        ))}

                    </div>

                    {review.status === 'paused' && (
                        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                            This rule will remain paused until
                            you activate it and meet the account
                            eligibility requirements.
                        </p>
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
                            onClick={() => {
                                setReview(null)
                                setError('')
                            }}
                        >
                            Go Back
                        </Button>

                        <Button
                            isLoading={mutation.isPending}
                            disabled={review.status === 'active' && !canActivate}
                            onClick={() => mutation.mutate(review)}
                        >
                            {review.status === 'active' ? 'Confirm and activate' : 'Save paused rule'}
                        </Button>

                    </div>

                </div>

            ) : (

                <form
                    onSubmit={handleReview}
                    className="space-y-5"
                >

                    {notice && (
                        <p role="status" className="rounded-xl bg-primary-light p-3 text-sm text-primary-dark">
                            {notice}
                        </p>
                    )}

                    <div className="grid gap-5 sm:grid-cols-2">

                        <label className="block text-sm font-medium text-text-label">

                            Rule Name *

                            <input
                                value={name}
                                onChange={event =>
                                    setName(event.target.value)
                                }
                                placeholder="e.g. Emergency Savings"
                                maxLength={80}
                                required
                                className={fieldClass}
                            />

                        </label>

                        <label className="block text-sm font-medium text-text-label">

                            Priority

                            <select
                                value={priority}
                                onChange={event =>
                                    setPriority(event.target.value)
                                }
                                className={fieldClass}
                            >

                                {Array.from(
                                    { length: 10 },
                                    (_, index) => index + 1
                                ).map(number => (

                                    <option
                                        key={number}
                                        value={number}
                                    >
                                        {number}
                                    </option>

                                ))}

                            </select>

                            <span className="mt-1 block text-xs text-text-muted">
                                1 is the highest priority.
                            </span>

                        </label>

                    </div>

                    <fieldset>

                        <legend className="text-sm font-medium text-text-label">
                            Destination Type *
                        </legend>

                        <div className="mt-[6px] grid gap-[10px] sm:grid-cols-2">

                            {[
                                {
                                    type: 'wallet',
                                    title: 'Move to Wallet',
                                    description: 'Internal budget, savings account.',
                                    icon: walletIcon,
                                },
                                {
                                    type: 'beneficiary',
                                    title: 'Send to Beneficiary',
                                    description: 'External bank payout',
                                    icon: beneficiaryIcon,
                                },
                            ].map(item => (

                                <label
                                    key={item.type}
                                    className={`flex cursor-pointer items-start gap-2 rounded-[14px] border p-3 ${
                                        destinationType === item.type
                                            ? 'border-black'
                                            : 'border-[#eaeaea]'
                                    }`}
                                >

                                    <span className="flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-[#f3f3f3]">

                                        <img
                                            src={item.icon}
                                            alt=""
                                        />

                                    </span>

                                    <span className="flex-1">

                                        <span className="block text-sm font-medium">
                                            {item.title}
                                        </span>

                                        <span className="block text-xs text-[#666]">
                                            {item.description}
                                        </span>

                                    </span>

                                    <input
                                        type="radio"
                                        name="destinationType"
                                        value={item.type}
                                        checked={
                                            destinationType === item.type
                                        }
                                        onChange={() => {
                                            setDestinationType(item.type)
                                            setDestinationId('')
                                        }}
                                        className="size-5 accent-black"
                                    />

                                </label>

                            ))}

                        </div>

                    </fieldset>

                    <label className="block text-sm font-medium text-text-label">

                        Select {
                            destinationType === 'wallet'
                                ? 'Wallet'
                                : 'Beneficiary'
                        } *

                        <select
                            value={destinationId}
                            onChange={event =>
                                setDestinationId(event.target.value)
                            }
                            required
                            className={fieldClass}
                        >

                            <option value="">
                                Select destination
                            </option>

                            {availableDestinations.map(item => (

                                <option
                                    key={item.id}
                                    value={item.id}
                                >
                                    {item.name ?? item.accountName}
                                </option>

                            ))}

                        </select>

                    </label>

                    {availableDestinations.length === 0 && (

                        <p className="text-sm text-text-secondary">

                            No available destinations.{' '}

                            <Link
                                to={
                                    destinationType === 'wallet'
                                        ? '/wallets'
                                        : '/beneficiaries'
                                }
                                onClick={onClose}
                                className="text-[#0876b9] underline"
                            >
                                Manage destinations
                            </Link>

                        </p>

                    )}

                    <fieldset>

                        <legend className="text-sm font-medium text-text-label">
                            Allocation Method & Value *
                        </legend>

                        <div className="mt-[6px] inline-flex rounded-[14px] bg-[#f9f9f9] p-[3px]">

                            {[
                                ['fixed', 'Fix Amount (₦)'],
                                ['percentage', 'Percentage (%)'],
                            ].map(([type, label]) => (

                                <button
                                    key={type}
                                    type="button"
                                    aria-pressed={method === type}
                                    onClick={() => {
                                        setMethod(type)
                                        setValue('')
                                    }}
                                    className={`rounded-xl px-3 py-2 text-sm ${
                                        method === type
                                            ? 'border border-white bg-black/5 font-medium'
                                            : 'text-[#666]'
                                    }`}
                                >
                                    {label}
                                </button>

                            ))}

                        </div>

                        <input
                            aria-label="Allocation value"
                            value={value}
                            onChange={event =>
                                setValue(event.target.value)
                            }
                            inputMode="decimal"
                            required
                            placeholder={
                                method === 'fixed'
                                    ? 'e.g. 30000'
                                    : 'e.g. 10'
                            }
                            className={fieldClass}
                        />

                    </fieldset>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    <Button
                        type="submit"
                        className="min-h-[60px]"
                        disabled={!availableDestinations.length}
                    >
                        Review Split Rule
                    </Button>

                </form>

            )}

        </Modal>
    )
}