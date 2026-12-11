import { useNavigate } from 'react-router-dom'
import { useState, useRef } from 'react'

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import { CheckCircle2 } from 'lucide-react'

import {
    getBanks,
    resolveBankAccount,
    createBeneficiary,
    updateBeneficiary,
} from './beneficiaryService'

import { getCategories } from '../wallets/walletService'

import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import getApiError from '../../utils/getApiError'

const fieldClass =
    'w-full min-h-[50px] rounded-xl border border-[#d0d5dd] bg-white px-4 py-3 text-sm'

export default function BeneficiaryForm({
    beneficiary,
    onClose,
    onSaved,
}) {
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const createRuleAfterSave = useRef(false)
    const [pendingAction, setPendingAction] = useState('save')

    const [bankCode, setBankCode] = useState('')
    const [accountNumber, setAccountNumber] = useState('')
    const [resolved, setResolved] = useState(null)

    const [categoryId, setCategoryId] = useState(
        beneficiary?.categoryId ??
        beneficiary?.category?.id ??
        ''
    )

    const [narration, setNarration] = useState(
        beneficiary?.narration ?? ''
    )

    const [error, setError] = useState('')

    const banksQuery = useQuery({
        queryKey: ['banks'],
        queryFn: getBanks,
        enabled: !beneficiary,
    })

    const categoriesQuery = useQuery({
        queryKey: ['categories'],
        queryFn: getCategories,
    })

    const banks = Array.isArray(banksQuery.data)
        ? banksQuery.data
        : banksQuery.data?.data ??
          banksQuery.data?.banks ??
          []

    const categories = Array.isArray(categoriesQuery.data)
        ? categoriesQuery.data
        : categoriesQuery.data?.data ??
          categoriesQuery.data?.categories ??
          []

    const resolveMutation = useMutation({
        mutationFn: resolveBankAccount,

        onSuccess: (response, variables) => {
            const account = response.data ?? response

            if (!account.accountName) {
                setError('The bank did not return an account name.')
                return
            }

            setResolved({
                ...account,
                bankCode: variables.bankCode,
                accountNumber: variables.accountNumber,
            })
        },

        onError: requestError => {
            setResolved(null)
            setError(getApiError(requestError))
        },
    })

    const saveMutation = useMutation({
        mutationFn: data =>
            beneficiary
                ? updateBeneficiary(beneficiary.id, data)
                : createBeneficiary(data),

        onSuccess: async response => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['beneficiaries'],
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

            const createdId = response?.id ?? response?.data?.id ?? response?.beneficiary?.id
            if (createRuleAfterSave.current && createdId) {
                navigate(`/split-rules?new=1&destinationType=beneficiary&destinationId=${createdId}`)
            }
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    const accountVerified =
        resolved?.bankCode === bankCode &&
        resolved?.accountNumber === accountNumber

    function handleResolve() {
        setError('')
        setResolved(null)

        if (!bankCode || !/^\d{10}$/.test(accountNumber)) {
            setError(
                'Select a bank and enter a valid 10-digit account number.'
            )
            return
        }

        resolveMutation.mutate({
            bankCode,
            accountNumber,
        })
    }

    function handleSubmit(event) {
        event.preventDefault()
        setError('')

        if (!categoryId) {
            setError('Select a beneficiary category.')
            return
        }

        if (!beneficiary && !accountVerified) {
            setError('Verify the bank account before saving.')
            return
        }

        const data = {
            categoryId,
            narration: narration.trim(),
        }

        if (!beneficiary) {
            data.bankCode = bankCode
            data.accountNumber = accountNumber
        }

        saveMutation.mutate(data)
    }

    const busy =
        resolveMutation.isPending ||
        saveMutation.isPending

    return (
        <Modal
            title={
                beneficiary
                    ? 'Edit Beneficiary'
                    : 'Add Beneficiary'
            }
            description="Add a recipient for your automated salary transfers."
            onClose={onClose}
            busy={busy}
        >

            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >

                {!beneficiary && (

                    <>

                        <label className="block text-sm font-medium">

                            Bank Name

                            <select
                                value={bankCode}
                                disabled={busy || banksQuery.isPending}
                                onChange={event => {
                                    setBankCode(event.target.value)
                                    setResolved(null)
                                    setError('')
                                }}
                                required
                                className={`${fieldClass} mt-2`}
                            >

                                <option value="">
                                    {banksQuery.isPending
                                        ? 'Loading banks...'
                                        : 'Select bank'}
                                </option>

                                {banks.map(bank => (
                                    <option
                                        key={bank.code}
                                        value={bank.code}
                                    >
                                        {bank.name}
                                    </option>
                                ))}

                            </select>

                        </label>

                        {banksQuery.isError && (
                            <button
                                type="button"
                                onClick={() => banksQuery.refetch()}
                                className="text-sm text-red-700"
                            >
                                Unable to load banks. Retry
                            </button>
                        )}

                        <label className="block text-sm font-medium">

                            Account Number

                            <input
                                inputMode="numeric"
                                value={accountNumber}
                                maxLength={10}
                                disabled={busy}
                                onChange={event => {
                                    setAccountNumber(
                                        event.target.value.replace(/\D/g, '')
                                    )
                                    setResolved(null)
                                    setError('')
                                }}
                                placeholder="Enter account number"
                                required
                                className={`${fieldClass} mt-2`}
                            />

                        </label>

                        <Button
                            variant="secondary"
                            onClick={handleResolve}
                            isLoading={resolveMutation.isPending}
                            disabled={
                                !bankCode ||
                                accountNumber.length !== 10 ||
                                saveMutation.isPending
                            }
                        >
                            Verify Account
                        </Button>

                        {accountVerified && (

                            <div
                                role="status"
                                className="flex items-center gap-3 rounded-xl bg-green-50 p-4 text-green-800"
                            >

                                <CheckCircle2 size={22} />

                                <div>

                                    <p className="text-xs">
                                        Verified Account Name
                                    </p>

                                    <p className="mt-1 font-medium">
                                        {resolved.accountName}
                                    </p>

                                </div>

                            </div>

                        )}

                    </>

                )}

                {beneficiary && (

                    <div className="rounded-xl bg-gray-100 p-4">

                        <p className="font-medium">
                            {beneficiary.accountName}
                        </p>

                        <p className="mt-1 text-sm text-text-secondary">
                            {beneficiary.bankName}
                        </p>

                    </div>

                )}

                <label className="block text-sm font-medium">

                    Category

                    <select
                        value={categoryId}
                        onChange={event =>
                            setCategoryId(event.target.value)
                        }
                        required
                        className={`${fieldClass} mt-2`}
                    >

                        <option value="">
                            Select category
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

                    Narration (Optional)

                    <input
                        value={narration}
                        onChange={event =>
                            setNarration(event.target.value)
                        }
                        maxLength={100}
                        placeholder="e.g. Monthly family support"
                        className={`${fieldClass} mt-2`}
                    />

                </label>

                {error && (
                    <p
                        role="alert"
                        className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </p>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                    <Button
                        type="submit"
                        variant={beneficiary ? 'primary' : 'secondary'}
                        isLoading={saveMutation.isPending && pendingAction === 'save'}
                        disabled={
                            (!beneficiary && !accountVerified) ||
                            resolveMutation.isPending ||
                            saveMutation.isPending
                        }
                        onClick={() => { createRuleAfterSave.current = false; setPendingAction('save') }}
                        className={beneficiary ? 'sm:col-span-2' : ''}
                    >
                        {beneficiary ? 'Save Changes' : 'Save Beneficiary'}
                    </Button>

                    {!beneficiary && (
                        <Button
                            type="submit"
                            isLoading={saveMutation.isPending && pendingAction === 'rule'}
                            disabled={!accountVerified || resolveMutation.isPending || saveMutation.isPending}
                            onClick={() => { createRuleAfterSave.current = true; setPendingAction('rule') }}
                        >
                            Save and Create Split Rule
                        </Button>
                    )}
                </div>

            </form>

        </Modal>
    )
}