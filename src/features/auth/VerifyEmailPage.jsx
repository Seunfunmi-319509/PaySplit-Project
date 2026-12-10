import { useState, useEffect } from 'react'
import {
    Link,
    useLocation,
    useNavigate,
    Navigate,
} from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'

import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import getApiError from '../../utils/getApiError'

import {
    verifyEmail,
    resendVerificationCode,
} from './authService'

export default function VerifyEmailPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const email = location.state?.email

    const [resendDeadline, setResendDeadline] = useState(
        () => Date.now() +
            (location.state?.resendAvailableInSeconds ?? 60) * 1000
    )

    const [secondsLeft, setSecondsLeft] = useState(
        location.state?.resendAvailableInSeconds ?? 60
    )

    const {
        register,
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
            const remaining = Math.max(
                0,
                Math.ceil((resendDeadline - Date.now()) / 1000)
            )

            setSecondsLeft(remaining)
        }

        updateCountdown()

        const timer = setInterval(updateCountdown, 1000)

        return () => clearInterval(timer)
    }, [resendDeadline])

    const verifyMutation = useMutation({
    mutationFn: verifyEmail,

    onSuccess: response => {
        if (!response.setupToken) {
            return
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
                response.resendAvailableInSeconds ?? 60

            setSecondsLeft(seconds)
            setResendDeadline(Date.now() + seconds * 1000)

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

    return (
        <section className="flex flex-col gap-8">

            <Link
                to="/signup"
                className="self-start text-primary-dark"
                aria-label="Back to signup"
            >
                <ArrowLeft size={24} />
            </Link>

            <header className="text-center space-y-2">
                <h1 className="text-xl font-semibold">
                    Verify your email
                </h1>

                <p className="text-sm text-text-secondary">
                    Enter the 6-digit verification code sent to
                </p>

                <p className="text-sm font-medium text-primary-dark break-all">
                    {email}
                </p>
            </header>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-4"
                noValidate
            >
                <Input
                    label="Verification Code"
                    placeholder="Enter 6-digit code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    disabled={
                        verifyMutation.isSuccess ||
                        resendMutation.isPending
                    }
                    {...register('code', {
                        required: 'Verification code is required',
                        pattern: {
                            value: /^\d{6}$/,
                            message: 'Enter a valid six-digit code',
                        },
                    })}
                    error={errors.code?.message}
                />

                {verifyMutation.isError && (
                    <p role="alert" className="text-sm text-red-600">
                        {getApiError(verifyMutation.error)}
                    </p>
                )}

                {verifyMutation.isSuccess && 
                    !verifyMutation.data?.setupToken && (
                    <p role="alert" className="text-sm text-red-600">
                        Email verified, but the setup token is missing!
                        please restart account setup
                    </p>
                )}

                <Button
                    type="submit"
                    isLoading={verifyMutation.isPending}
                    disabled={
                        verifyMutation.isSuccess ||
                        resendMutation.isPending
                    }
                >
                    Verify Email
                </Button>
            </form>

            <div className="text-center space-y-2">
                <p className="text-sm text-text-secondary">
                    Didn't receive the code?
                </p>

                <button
                    type="button"
                    onClick={handleResend}
                    disabled={
                        secondsLeft > 0 ||
                        resendMutation.isPending ||
                        verifyMutation.isPending ||
                        verifyMutation.isSuccess
                    }
                    className="text-sm font-medium text-primary-dark disabled:text-text-muted"
                >
                    {resendMutation.isPending
                        ? 'Sending code...'
                        : secondsLeft > 0
                            ? `Resend code in ${secondsLeft}s`
                            : 'Resend Code'}
                </button>

                {resendMutation.isError && (
                    <p role="alert" className="text-sm text-red-600">
                        {getApiError(resendMutation.error)}
                    </p>
                )}

                {resendMutation.isSuccess && (
                    <p role="status" className="text-sm text-green-700">
                        A new verification code has been sent.
                    </p>
                )}
            </div>

        </section>
    )
}