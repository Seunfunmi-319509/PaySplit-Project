import { useState } from 'react'

import { Link } from 'react-router-dom'

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import {
    Clock,
    ShieldAlert,
    Check,
} from 'lucide-react'

import {
    getCountries,
    getKycStatus,
    updateKycProfile,
    verifyNigerianIdentity,
    verifyInternationalIdentity,
    submitLiveness,
} from './kycService'

import { getDashboardSummary } from '../dashboard/dashboardService'

import { verificationState } from './verificationState'
import KycLayout from './KycLayout'
import LivenessCamera from './LivenessCamera'

import Button from '../../components/ui/Button'
import getApiError from '../../utils/getApiError'

const fieldClass =
    'w-full min-h-[60px] rounded-xl border border-[#d0d5dd] bg-white px-[14px] py-3 text-base shadow-sm'

const labelClass =
    'block mb-2 text-sm font-medium text-[#344054]'

function validImage(file) {
    return file &&
        ['image/jpeg', 'image/png'].includes(file.type) &&
        file.size <= 2 * 1024 * 1024
}

export default function KycPage() {
    const queryClient = useQueryClient()

    const [selectedStep, setSelectedStep] = useState(null)

    const [country, setCountry] = useState('')
    const [phone, setPhone] = useState('')

    const [method, setMethod] = useState('bvn')
    const [idNumber, setIdNumber] = useState('')

    const [documentType, setDocumentType] = useState('passport')
    const [front, setFront] = useState(null)
    const [back, setBack] = useState(null)

    const [selfie, setSelfie] = useState(null)
    const [error, setError] = useState('')

    const countriesQuery = useQuery({
        queryKey: ['kyc', 'countries'],
        queryFn: getCountries,
    })

    const statusQuery = useQuery({
        queryKey: ['kyc', 'status'],
        queryFn: getKycStatus,
    })

    const dashboardQuery = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: getDashboardSummary,
    })

    const kycData = statusQuery.data

    const onboarding =
        kycData?.onboarding ??
        dashboardQuery.data?.onboarding

    const verification = verificationState(kycData, onboarding?.progress?.kycCompleted)

    const identityStatus =
        kycData?.steps?.identity?.status

    const profileCompleted =
        kycData?.steps?.profile?.completed

    const identityCompleted =
        ['approved', 'verified', 'completed'].includes(
            identityStatus
        )

    const stepMap = {
        profile: 0,
        identity: 1,
        liveness: 2,
    }   

    const automaticStep =
        stepMap[kycData?.currentStep] ??
        verification.retryStep ??
        (!profileCompleted
            ? 0
            : !identityCompleted
                ? 1
                : 2)

    const step = selectedStep ?? automaticStep

    const verificationCountry =
        kycData?.steps?.profile?.countryCode ?? ''

    const activeCountry =
        country || verificationCountry

    const payload = countriesQuery.data
    const list = Array.isArray(payload)
        ? payload
        : payload?.data ?? payload?.countries
    const countries = Array.isArray(list)
        ? list.filter(item => (item?.code || item?.countryCode) && item.dialCode)
        : []
    const phoneCodes = Object.fromEntries(
        countries.map(item => [item.code || item.countryCode, item.dialCode])
    )

    const refreshVerification = async () => {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: ['kyc', 'status'],
            }),
            queryClient.invalidateQueries({
                queryKey: ['dashboard'],
            }),
            queryClient.invalidateQueries({
                queryKey: ['salary-account'],
            }),
        ])
    }

    const mutation = useMutation({
        mutationFn: async () => {

            if (step === 0) {

                const digits = phone.replace(/\D/g, '')

                const phoneNumber = phone.trim().startsWith('+')
                    ? `+${digits}`
                    : `${phoneCodes[country]}${digits.replace(/^0/, '')}`

                return updateKycProfile({
                    countryCode: country,
                    phoneNumber,
                })
            }

            if (step === 1) {

                if (activeCountry === 'NG') {

                    return verifyNigerianIdentity({
                        method,
                        idNumber,
                    })
                }

                return verifyInternationalIdentity({
                    documentType,
                    front,
                    back,
                })
            }

            return submitLiveness(selfie)
        },

        onSuccess: async () => {
            setIdNumber('')
            setFront(null)
            setBack(null)
            setSelfie(null)

            await refreshVerification()

            setSelectedStep(null)
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    function handleSubmit(event) {
        event.preventDefault()
        setError('')

        if (step === 0) {

            if (!country || !phoneCodes[country]) {
                setError('Please select your country.')
                return
            }

            if (!/^\+?[\d\s()-]{7,20}$/.test(phone)) {
                setError('Please enter a valid mobile phone number.')
                return
            }
        }

        if (step === 1) {

            if (!activeCountry) {
                setError('Please select your verification country.')
                return
            }

            if (activeCountry === 'NG') {

                if (!/^\d{11}$/.test(idNumber)) {
                    setError('Your BVN or NIN must contain exactly 11 digits.')
                    return
                }

            } else {

                if (!validImage(front)) {
                    setError('Upload a JPG or PNG document, no larger than 2 MB.')
                    return
                }

                if (back && !validImage(back)) {
                    setError('The back image must be JPG or PNG and no larger than 2 MB.')
                    return
                }
            }
        }

        if (step === 2 && !selfie) {
            setError('Please capture your selfie first.')
            return
        }

        mutation.mutate()
    }

    if (
        dashboardQuery.isPending ||
        statusQuery.isPending
    ) {
        return (
            <p role="status" className="p-9">
                Loading verification details...
            </p>
        )
    }

    if (
        dashboardQuery.isError ||
        statusQuery.isError
    ) {
        return (
            <div className="max-w-md mx-auto p-6 space-y-4">

                <h1 role="alert" className="text-xl font-medium">Unable to load verification details.</h1>

                <Button onClick={() => {
                    dashboardQuery.refetch()
                    statusQuery.refetch()
                }}>
                    Try again
                </Button>

            </div>
        )
    }

    if (verification.status === 'approved') {
        return (
            <KycLayout step={2} complete>

                <div className="kyc-done flex flex-1 flex-col items-center text-center gap-5">

                    <span className="kyc-done-badge" aria-hidden="true">
                        <Check size={44} strokeWidth={3} />
                    </span>

                    <h2 className="text-[22px] font-semibold">
                        Identity Approved
                    </h2>

                    <p className="max-w-[300px] text-sm text-text-secondary">
                        Your identity and liveness checks have been approved by the provider.
                    </p>

                    <ol className="kyc-done-steps">
                        <li>
                            <span className="kyc-done-tag">Step 1 · Done</span>
                            <strong>Profile &amp; Identity Verification</strong>
                            <span>Biometric liveness</span>
                        </li>
                        <li>
                            <span className="kyc-done-tag">Step 2</span>
                            <strong>Setup Checklist</strong>
                            <span>Income, wallets &amp; rules</span>
                        </li>
                    </ol>

                    <div className="mt-auto grid w-full gap-3">
                        <Link to="/dashboard" className="text-sm font-medium text-[#0876b9]">
                            Skip for now
                        </Link>
                        <Link
                            to="/setup"
                            className="w-full rounded-xl bg-primary text-primary-dark py-4 text-center font-medium"
                        >
                            Continue to Setup Checklist
                        </Link>
                    </div>

                </div>

            </KycLayout>
        )
    }

    if (verification.status === 'pending_review') {
        return (
            <KycLayout step={automaticStep}>

                <div className="flex flex-1 flex-col items-center justify-center text-center gap-5">

                    <Clock
                        size={64}
                        className="text-primary"
                    />

                    <h2 className="kyc-step-title text-[28px] font-medium">
                        Pending review
                    </h2>

                    <p className="text-text-secondary">
                        Your information is being reviewed.
                        Check your verification status for updates.
                    </p>

                    <Button
                        onClick={refreshVerification}
                        isLoading={statusQuery.isFetching || dashboardQuery.isFetching}
                    >
                        Check status
                    </Button>

                    <Link
                        to="/dashboard"
                        className="text-sm text-[#0876b9]"
                    >
                        Back to Dashboard
                    </Link>

                </div>

            </KycLayout>
        )
    }

    return (
        <KycLayout
            step={step}
            onPrevious={
                step > 0
                    ? () => {
                        setError('')
                        setSelectedStep(step - 1)
                    }
                    : undefined
            }
        >

            <form
                onSubmit={handleSubmit}
                className="flex flex-1 flex-col justify-between gap-6"
            >

                <div className="space-y-5 lg:space-y-8">
                    <div
                        role="status"
                        className={verification.needsAction
                            ? 'rounded-xl bg-amber-50 p-4 text-sm text-amber-950'
                            : 'text-sm text-text-secondary'}
                    >
                        <p className="font-semibold">Verification: {verification.label}</p>
                        {verification.needsAction && (
                            <p className="mt-1">
                                {step === 0 && 'Review your country and phone number before continuing.'}
                                {step === 1 && 'Check the selected document and correct your identity details before resubmitting.'}
                                {step === 2 && 'Review the camera instructions and take a new photo if requested.'}
                            </p>
                        )}
                        <button
                            type="button"
                            disabled={statusQuery.isFetching || mutation.isPending}
                            onClick={refreshVerification}
                            className="mt-1 min-h-9 font-medium underline"
                        >
                            {statusQuery.isFetching ? 'Checking status…' : 'Check status'}
                        </button>
                    </div>

                    {step === 0 && (

                        <>

                            <div>

                                <h2 className="kyc-step-title text-[28px] font-medium">
                                    Profile Basics
                                </h2>

                                <p className="mt-1 text-base lg:text-lg text-text-secondary">
                                    Select your operating region and default
                                    currency for salary processing.
                                </p>

                            </div>

                            <div className="space-y-6">

                                <div>

                                    <label
                                        htmlFor="country"
                                        className={labelClass}
                                    >
                                        Country
                                    </label>

                                    <select
                                        id="country"
                                        disabled={countriesQuery.isPending || !countries.length}
                                        value={country}
                                        onChange={event =>
                                            setCountry(event.target.value)
                                        }
                                        required
                                        className={fieldClass}
                                    >

                                        <option value="">
                                            {countriesQuery.isPending ? 'Loading countries…' : 'Select your country'}
                                        </option>

                                        {countries.map(item => {

                                            const code =
                                                item.code || item.countryCode

                                            return (
                                                <option
                                                    key={code}
                                                    value={code}
                                                >
                                                    {item.name ?? item.countryName ?? code}
                                                </option>
                                            )
                                        })}

                                    </select>

                                    {!countriesQuery.isPending && !countries.length && (
                                        <button
                                            type="button"
                                            onClick={() => countriesQuery.refetch()}
                                            className="mt-2 text-sm text-red-700"
                                        >
                                            Unable to load countries. Retry
                                        </button>
                                    )}

                                </div>

                                <div>

                                    <label
                                        htmlFor="phone"
                                        className={labelClass}
                                    >
                                        Mobile Phone Number
                                    </label>

                                    <div className="flex min-h-[60px] rounded-xl border border-[#d0d5dd] bg-white overflow-hidden focus-within:ring-2 focus-within:ring-primary-dark">

                                        <span className="flex items-center px-4 border-r border-[#d0d5dd] text-text-muted">

                                            {phoneCodes[country] ?? '+'}

                                        </span>

                                        <input
                                            id="phone"
                                            type="tel"
                                            autoComplete="tel-national"
                                            value={phone}
                                            onChange={event =>
                                                setPhone(event.target.value)
                                            }
                                            placeholder="803 456 7890"
                                            required
                                            className="w-full min-w-0 px-4 py-3"
                                        />

                                    </div>

                                </div>

                            </div>

                        </>

                    )}

                    {step === 1 && (

                        <>

                            <div>

                                <h2 className="kyc-step-title text-[28px] font-medium">
                                    Select Verification Region
                                </h2>

                                <p className="mt-1 text-base lg:text-lg text-text-secondary">
                                    Provide government identification credentials
                                    corresponding to your country.
                                </p>

                            </div>

                            <div className="space-y-6">

                                <div>

                                    <label
                                        htmlFor="verification-country"
                                        className={labelClass}
                                    >
                                        Verification country
                                    </label>

                                <select
                                    id="verification-country"
                                    value={activeCountry}
                                    disabled
                                    className={`${fieldClass} disabled:bg-gray-100`}
                                >
                                    <option value="">
                                        Complete your profile first
                                    </option>

                                    {countries.map(item => (
                                        <option
                                            key={item.code}
                                            value={item.code}
                                        >
                                            {item.name}
                                        </option>
                                    ))}
                                </select>

                                </div>

                                <div className="grid grid-cols-2 gap-3">

                                    <div className={`rounded-[14px] border p-3 ${
                                        activeCountry === 'NG'
                                            ? 'border-charcoal'
                                            : 'border-gray-200'
                                    }`}>

                                        <p className="text-sm font-medium">
                                            Nigeria Identity
                                        </p>

                                        <p className="mt-1 text-xs text-text-muted">
                                            BVN or NIN
                                        </p>

                                    </div>

                                    <div className={`rounded-[14px] border p-3 ${
                                        activeCountry && activeCountry !== 'NG'
                                            ? 'border-charcoal'
                                            : 'border-gray-200'
                                    }`}>

                                        <p className="text-sm font-medium">
                                            International ID
                                        </p>

                                        <p className="mt-1 text-xs text-text-muted">
                                            Passport / Driver’s License
                                        </p>

                                    </div>

                                </div>

                                {activeCountry === 'NG' ? (

                                    <div>

                                        <p className={labelClass}>
                                            Select Identity Verification Method *
                                        </p>

                                        <div className="flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1 mb-3">

                                            {[
                                                ['bvn', 'Bank Verification Number (BVN)'],
                                                ['nin', 'National ID (NIN)'],
                                            ].map(([value, label]) => (

                                                <button
                                                    key={value}
                                                    type="button"
                                                    aria-pressed={method === value}
                                                    onClick={() => {
                                                        setMethod(value)
                                                        setIdNumber('')
                                                        setError('')
                                                    }}
                                                    className={`flex-1 rounded-lg px-3 py-2 text-sm ${
                                                        method === value
                                                            ? 'bg-white shadow-sm font-medium'
                                                            : 'text-text-muted'
                                                    }`}
                                                >
                                                    {label}
                                                </button>

                                            ))}

                                        </div>

                                        <label
                                            htmlFor="identity-number"
                                            className="sr-only"
                                        >
                                            {method.toUpperCase()} number
                                        </label>

                                        <input
                                            id="identity-number"
                                            type="password"
                                            inputMode="numeric"
                                            autoComplete="off"
                                            maxLength={11}
                                            value={idNumber}
                                            onChange={event =>
                                                setIdNumber(
                                                    event.target.value.replace(/\D/g, '')
                                                )
                                            }
                                            placeholder={`Enter your ${method.toUpperCase()}`}
                                            required
                                            className={fieldClass}
                                        />

                                        <p className="mt-2 text-xs leading-5 text-text-secondary">
                                            Your identifier is submitted to the
                                            verification service over HTTPS.
                                        </p>

                                    </div>

                                ) : activeCountry &&

                                    <div className="space-y-4">

                                        <div>

                                            <label
                                                htmlFor="document-type"
                                                className={labelClass}
                                            >
                                                Document type
                                            </label>

                                            <select
                                                id="document-type"
                                                value={documentType}
                                                onChange={event =>
                                                    setDocumentType(event.target.value)
                                                }
                                                className={fieldClass}
                                            >

                                                <option value="passport">
                                                    Passport
                                                </option>

                                                <option value="drivers_license">
                                                    Driver’s License
                                                </option>

                                            </select>

                                        </div>

                                        <div>

                                            <label
                                                htmlFor="document-front"
                                                className={labelClass}
                                            >
                                                Front of document
                                            </label>

                                            <input
                                                id="document-front"
                                                type="file"
                                                accept="image/jpeg,image/png"
                                                required
                                                onChange={event =>
                                                    setFront(event.target.files[0] ?? null)
                                                }
                                                className="w-full rounded-xl border border-dashed border-gray-300 p-4 text-sm"
                                            />

                                        </div>

                                        <div>

                                            <label
                                                htmlFor="document-back"
                                                className={labelClass}
                                            >
                                                Back of document (optional)
                                            </label>

                                            <input
                                                id="document-back"
                                                type="file"
                                                accept="image/jpeg,image/png"
                                                onChange={event =>
                                                    setBack(event.target.files[0] ?? null)
                                                }
                                                className="w-full rounded-xl border border-dashed border-gray-300 p-4 text-sm"
                                            />

                                        </div>

                                        <p className="text-xs text-text-muted">
                                            JPG or PNG. Maximum 2 MB per image.
                                        </p>

                                    </div>

                                }

                            </div>

                        </>

                    )}

                    {step === 2 && (

                        <>

                            <div>

                                <h2 className="kyc-step-title text-[28px] font-medium">
                                    Biometrics Liveness
                                </h2>

                                <p className="mt-1 text-base lg:text-lg text-text-secondary">
                                    Position your face within the frame
                                    to complete your identity verification.
                                </p>

                            </div>

                            <LivenessCamera onCapture={setSelfie} />

                            <p className="text-center text-sm text-text-secondary">
                                Ensure your face is clearly visible and
                                you are in a well-lit environment.
                            </p>

                        </>

                    )}

                </div>

                <div className="space-y-4">

                    {error && (

                        <div
                            role="alert"
                            className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                        >
                            <ShieldAlert size={18} className="shrink-0" />

                            {error}
                        </div>

                    )}

                    <Button
                        type="submit"
                        isLoading={mutation.isPending}
                        disabled={
                            step === 0 && (countriesQuery.isPending || !countries.length)
                        }
                        className="min-h-[60px]"
                    >

                        {step === 0
                            ? 'Continue'
                            : step === 1
                                ? activeCountry === 'NG'
                                    ? `Verify ${method.toUpperCase()}`
                                    : 'Verify Identity'
                                : 'Complete Verification'}

                    </Button>

                </div>

            </form>

        </KycLayout>
    )
}