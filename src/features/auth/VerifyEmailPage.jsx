import { useState, useEffect } from 'react'

import {
    Link,
    useLocation,
    useNavigate,
    Navigate,
} from 'react-router-dom'

import { useForm, Controller } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'

import Button from '../../components/ui/Button'
import VerificationCodeInput from '../../components/ui/VerificationCodeInput'
import getApiError from '../../utils/getApiError'
import useAuth from '../../hooks/useAuth'
import { takePassword } from './pendingPassword'

import {
    verifyEmail,
    resendVerificationCode,
    setPassword,
} from './authService'

export default function VerifyEmailPage() {
    const { establishSession } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const email = location.state?.email

    const initialSeconds =
        location.state?.resendAvailableInSeconds ??
        location.state?.resendAvailableinSeconds ??
        60

    const [resendDeadline, setResendDeadline] = useState(
        () => Date.now() + initialSeconds * 1000
    )

    const [secondsLeft, setSecondsLeft] =
        useState(initialSeconds)

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            code: '',
        },
    })

    useEffect(() => {
        function updateCountdown() {
            setSecondsLeft(
                Math.max(
                    0,
                    Math.ceil(
                        (resendDeadline - Date.now()) / 1000
                    )
                )
            )
        }

        updateCountdown()

        const timer = setInterval(updateCountdown, 1000)

        return () => clearInterval(timer)
    }, [resendDeadline])

    const verifyMutation = useMutation({
        mutationFn: verifyEmail,

        onSuccess: async response => {
            if (!response.setupToken) return

            // Finish registration with the password entered at sign-up (PRD FR-01).
            const held = takePassword(email)
            if (held) {
                try {
                    const session = await setPassword(
                        { password: held.password, confirmPassword: held.confirmPassword },
                        response.setupToken
                    )
                    establishSession(session)
                    navigate('/dashboard', { replace: true })
                    return
                } catch {
                    // Fall back to the Create Password step, which shows the API's reason.
                }
            }

            navigate('/create-password', {
                state: {
                    email,
                    setupToken: response.setupToken,
                },
                replace: true,
            })
        },
    })

    const resendMutation = useMutation({
        mutationFn: resendVerificationCode,

        onSuccess: response => {
            const seconds =
                response.resendAvailableInSeconds ??
                response.resendAvailableinSeconds ??
                60

            setSecondsLeft(seconds)
            setResendDeadline(
                Date.now() + seconds * 1000
            )

            verifyMutation.reset()
            reset()
        },
    })

    function onSubmit(data) {
        verifyMutation.mutate({
            email,
            code: data.code,
        })
    }

    function handleResend() {
        if (secondsLeft > 0) return

        resendMutation.mutate(email)
    }

    if (!email) {
        return <Navigate to="/signup" replace />
    }

    const busy =
        verifyMutation.isPending ||
        resendMutation.isPending ||
        verifyMutation.isSuccess

    return (
        <section className="flex flex-col gap-8">
            <Link
                to="/signup"
                aria-label="Back to signup"
                className="self-start text-primary-dark lg:hidden"
            >
                <ArrowLeft size={24} />
            </Link>

            <header className="text-center space-y-1">
                <h1 className="text-xl font-semibold">
                    Please check your email
                </h1>

                <p className="text-sm text-text-secondary break-words">
                    We've sent a code to {email}
                </p>
            </header>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-4 lg:pt-6"
                noValidate
            >
                <Controller
                    name="code"
                    control={control}
                    rules={{
                        required: 'Enter your verification code',
                        pattern: {
                            value: /^\d{6}$/,
                            message: 'Enter all six digits',
                        },
                    }}
                    render={({ field }) => (
                        <VerificationCodeInput
                            value={field.value}
                            onChange={field.onChange}
                            disabled={busy}
                            error={errors.code?.message}
                        />
                    )}
                />

                <div className="text-center text-sm text-text-secondary">
                    Didn't get a code?{' '}

                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={secondsLeft > 0 || busy}
                        className="
                            underline text-primary-dark
                            disabled:text-text-muted
                        "
                    >
                        {resendMutation.isPending
                            ? 'Sending code...'
                            : secondsLeft > 0
                                ? `Resend in ${secondsLeft}s`
                                : 'Click to resend'}
                    </button>
                </div>

                {verifyMutation.isError && (
                    <p
                        role="alert"
                        className="text-sm text-red-700"
                    >
                        {getApiError(verifyMutation.error)}
                    </p>
                )}

                {verifyMutation.isSuccess &&
                    !verifyMutation.data?.setupToken && (
                        <p
                            role="alert"
                            className="text-sm text-red-700"
                        >
                            The setup token is missing.
                            Please restart account setup.
                        </p>
                    )}

                {resendMutation.isError && (
                    <p
                        role="alert"
                        className="text-sm text-red-700"
                    >
                        {getApiError(resendMutation.error)}
                    </p>
                )}

                {resendMutation.isSuccess && (
                    <p
                        role="status"
                        className="text-sm text-green-700"
                    >
                        A new verification code has been sent.
                    </p>
                )}

                <Button
                    type="submit"
                    isLoading={verifyMutation.isPending}
                    disabled={busy}
                >
                    Verify email
                </Button>
            </form>
        </section>
    )
}