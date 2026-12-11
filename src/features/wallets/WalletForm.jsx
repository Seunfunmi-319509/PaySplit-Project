import { useState } from 'react'

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import { Check } from 'lucide-react'

import {
    getCategories,
    createWallet,
    updateWallet,
} from './walletService'

import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'

import moneyToMinorUnits from '../../utils/moneyToMinorUnits'
import getApiError from '../../utils/getApiError'

const colors = {
    green: '#22A447',
    orange: '#F5582A',
    purple: '#8B3DF5',
    blue: '#4BA3F2',
    red: '#E5484D',
    yellow: '#F5B82A',
    teal: '#14B8A6',
    pink: '#EC4899',
}

const fieldClass =
    'w-full min-h-[50px] rounded-xl border border-[#d0d5dd] bg-white px-4 py-3 text-sm'

export default function WalletForm({
    wallet,
    onClose,
    onSaved,
}) {
    const queryClient = useQueryClient()

    const [name, setName] = useState(
        wallet?.name ?? ''
    )

    const [categoryId, setCategoryId] = useState(
        wallet?.categoryId ?? wallet?.category?.id ?? ''
    )

    const [accentColor, setAccentColor] = useState(
        wallet?.accentColor ?? 'green'
    )

    const [target, setTarget] = useState(
        wallet?.targetAmount != null
            ? String(wallet.targetAmount / 100)
            : ''
    )

    const [error, setError] = useState('')

    const categoriesQuery = useQuery({
        queryKey: ['categories'],
        queryFn: getCategories,
    })

    const categories = Array.isArray(categoriesQuery.data)
        ? categoriesQuery.data
        : categoriesQuery.data?.data ??
          categoriesQuery.data?.categories ??
          []

    const mutation = useMutation({
        mutationFn: data =>
            wallet
                ? updateWallet(wallet.id, data)
                : createWallet(data),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['wallets'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['setup'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['split-rules'],
                }),
            ])

            onSaved?.()
            onClose()
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    function handleSubmit(event) {
        event.preventDefault()
        setError('')

        try {
            if (!name.trim()) {
                throw new Error('Enter a wallet name.')
            }

            if (!categoryId) {
                throw new Error('Select a category.')
            }

            const targetAmount = target.trim()
                ? moneyToMinorUnits(target)
                : null

            if (targetAmount !== null && targetAmount <= 0) {
                throw new Error(
                    'Your savings target must be greater than zero.'
                )
            }

            mutation.mutate({
                name: name.trim(),
                categoryId,
                accentColor,
                targetAmount,
            })

        } catch (validationError) {
            setError(validationError.message)
        }
    }

    return (
        <Modal
            title={wallet ? 'Edit Wallet' : 'Create Wallet'}
            description="Organise your salary into dedicated savings wallets."
            onClose={onClose}
            busy={mutation.isPending}
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >

                <label className="block text-sm font-medium">

                    Wallet Name

                    <input
                        value={name}
                        onChange={event =>
                            setName(event.target.value)
                        }
                        placeholder="e.g. Emergency Fund"
                        maxLength={60}
                        required
                        className={`${fieldClass} mt-2`}
                    />

                </label>

                <label className="block text-sm font-medium">

                    Category

                    <select
                        value={categoryId}
                        onChange={event =>
                            setCategoryId(event.target.value)
                        }
                        required
                        disabled={categoriesQuery.isPending}
                        className={`${fieldClass} mt-2`}
                    >

                        <option value="">
                            {categoriesQuery.isPending
                                ? 'Loading categories...'
                                : 'Select category'}
                        </option>

                        {categories.map(category => (
                            <option
                                key={category.id}
                                value={category.id}
                            >
                                {category.name}
                            </option>
                        ))}

                    </select>

                </label>

                {categoriesQuery.isError && (
                    <button
                        type="button"
                        onClick={() => categoriesQuery.refetch()}
                        className="text-sm text-red-700"
                    >
                        Unable to load categories. Retry
                    </button>
                )}

                <label className="block text-sm font-medium">

                    Target Amount (Optional)

                    <input
                        inputMode="decimal"
                        value={target}
                        onChange={event =>
                            setTarget(event.target.value)
                        }
                        placeholder="₦0.00"
                        className={`${fieldClass} mt-2`}
                    />

                </label>

                <fieldset>

                    <legend className="text-sm font-medium">
                        Wallet Colour
                    </legend>

                    <div className="mt-3 flex flex-wrap gap-3">

                        {Object.entries(colors).map(
                            ([color, hex]) => (

                                <button
                                    key={color}
                                    type="button"
                                    aria-label={`${color} wallet`}
                                    aria-pressed={accentColor === color}
                                    onClick={() =>
                                        setAccentColor(color)
                                    }
                                    style={{ backgroundColor: hex }}
                                    className={`flex size-9 items-center justify-center rounded-full text-white ${
                                        accentColor === color
                                            ? 'ring-2 ring-offset-2 ring-charcoal'
                                            : ''
                                    }`}
                                >

                                    {accentColor === color && (
                                        <Check size={18} />
                                    )}

                                </button>

                            )
                        )}

                    </div>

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
                    isLoading={mutation.isPending}
                    disabled={categoriesQuery.isPending}
                >
                    {wallet ? 'Save Changes' : 'Create Wallet'}
                </Button>

            </form>

        </Modal>
    )
}