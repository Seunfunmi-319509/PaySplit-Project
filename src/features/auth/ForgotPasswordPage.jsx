import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'

import {
    ArrowLeft,
    CheckCircle2,
} from 'lucide-react'

import {
    forgotPassword,
    verifyResetCode,
    resetPassword,
} from './authService'

import Input from '../../components/ui/Input'
import PasswordInput from '../../components/ui/PasswordInput'
import Button from '../../components/ui/Button'

import getApiError from '../../utils/getApiError'

export default function ForgotPasswordPage() {
    const [step, setStep] = useState('email')

    const [email, setEmail] = useState('')
    const [code, setCode] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const mutation = useMutation({
        mutationFn: async action => {
            if (action === 'email') {
                return forgotPassword(email)
            }

            if (action === 'verify') {
                return verifyResetCode({ email, code })
            }

            if (action === 'password') {
                return resetPassword({
                    email,
                    newPassword: password,
                })
            }

            throw new Error('Unsupported action.')
        },

        onSuccess: (_, action) => {
            setError('')

            if (action === 'email') {
                setStep('verify')

                setMessage(
                    'If the account exists, check your email for a verification code.'
                )
            }

            if (action === 'verify') {
                setStep('password')
                setMessage('')
            }

            if (action === 'password') {
                setStep('complete')
                setPassword('')
                setConfirmPassword('')
                setCode('')
                setMessage('')
            }
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    function handleSubmit(event) {
        event.preventDefault()

        setError('')
        setMessage('')

        if (step === 'verify' && !/^\d{6}$/.test(code)) {
            setError('Enter the six-digit verification code.')
            return
        }

        if (step === 'password') {
            if (
                password.length < 8 ||
                !/[A-Z]/.test(password) ||
                !/[a-z]/.test(password) ||
                !/\d/.test(password) ||
                !/[^A-Za-z0-9\s]/.test(password)
            ) {
                setError(
                    'Use at least eight characters, including uppercase, lowercase, a number and a special character.'
                )

                return
            }

            if (password !== confirmPassword) {
                setError('Passwords do not match.')
                return
            }
        }

        mutation.mutate(step)
    }

    const headings = {
        email: 'Forgot Password?',
        verify: 'Verify Your Email',
        password: 'Create New Password',
        complete: 'Password Reset Successful',
    }

    const descriptions = {
        email: 'Enter the email associated with your account.',
        verify: 'Enter the verification code sent to your email.',
        password: 'Choose a new secure password for your account.',
        complete: 'You can now log in using your new password.',
    }

    return (
        <section className="flex flex-col gap-8">

            <Link
                to="/login"
                className="flex items-center gap-2 text-sm text-primary-dark"
            >
                <ArrowLeft size={18} />
                Back to Login
            </Link>

            <div className="space-y-2 text-center">

                {step === 'complete' && (

                    <CheckCircle2
                        size={56}
                        className="mx-auto mb-4 text-green-600"
                    />

                )}

                <h1 className="text-xl font-semibold">
                    {headings[step]}
                </h1>

                <p className="text-sm text-text-secondary">
                    {descriptions[step]}
                </p>

            </div>

            {step === 'complete' ? (

                <Link
                    to="/login"
                    className="flex min-h-[50px] items-center justify-center rounded-xl bg-primary font-medium text-primary-dark"
                >
                    Log In
                </Link>

            ) : (

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    {step === 'email' && (

                        <Input
                            label="Email Address"
                            type="email"
                            value={email}
                            onChange={event =>
                                setEmail(event.target.value)
                            }
                            autoComplete="email"
                            required
                        />

                    )}

                    {step === 'verify' && (

                        <>

                            <Input
                                label="Verification Code"
                                value={code}
                                onChange={event =>
                                    setCode(
                                        event.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, 6)
                                    )
                                }
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                required
                            />

                            <button
                                type="button"
                                disabled={mutation.isPending}
                                onClick={() => mutation.mutate('email')}
                                className="text-sm text-[#0876b9]"
                            >
                                Resend Code
                            </button>

                        </>

                    )}

                    {step === 'password' && (

                        <>

                            <PasswordInput
                                label="New Password"
                                value={password}
                                onChange={event =>
                                    setPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                required
                            />

                            <PasswordInput
                                label="Confirm Password"
                                value={confirmPassword}
                                onChange={event =>
                                    setConfirmPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                required
                            />

                        </>

                    )}

                    {error && (

                        <p role="alert" className="text-sm text-red-700">
                            {error}
                        </p>

                    )}

                    {message && (

                        <p role="status" className="text-sm text-text-secondary">
                            {message}
                        </p>

                    )}

                    <Button
                        type="submit"
                        isLoading={mutation.isPending}
                    >

                        {step === 'email'
                            ? 'Send Verification Code'
                            : step === 'verify'
                                ? 'Verify Code'
                                : 'Reset Password'}

                    </Button>

                </form>

            )}

        </section>
    )
}