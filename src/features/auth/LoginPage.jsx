import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ScanFace } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'

import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import PasswordInput from '../../components/ui/PasswordInput'

import useAuth from '../../hooks/useAuth'
import getApiError from '../../utils/getApiError'
import { login } from './authService'

export default function LoginPage() {
    const navigate = useNavigate()
    // Figma shows these; the API has no endpoints for them yet (see README).
    const [unavailable, setUnavailable] = useState('')

    function explainUnavailable(feature) {
        setUnavailable(`${feature} isn’t available yet. The PaySplit API doesn’t support it in this version, so please sign in with your email and password.`)
    }
    const { establishSession } = useAuth()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: {
            email: '',
            password: '',
        },
    })

    const loginMutation = useMutation({
        mutationFn: async credentials => {
            const response = await login(credentials)

            establishSession(response)

            return response
        },

        onSuccess: () => {
            navigate('/dashboard', { replace: true })
        },

        onError: (error, variables) => {
            const response = error.response?.data

            if (response?.code === 'ACCOUNT_SETUP_INCOMPLETE') {
                navigate('/verify-email', {
                    state: {
                        email: variables.email,
                        resendAvailableInSeconds:
                            response.resendAvailableInSeconds ?? 60,
                    },
                })
            }
        },
    })

    function onSubmit(data) {
        loginMutation.mutate({
            email: data.email.trim(),
            password: data.password,
        })
    }

    return (
        <section className="flex flex-col gap-8">

            <p className="auth-switch-mobile">
                Don't have an account?{' '}
                <Link
                    to="/signup"
                    className="font-medium text-primary underline"
                >
                    Sign Up
                </Link>
            </p>

            <header className="text-center space-y-1">
                <h1 className="text-xl font-semibold">
                    Welcome back!
                </h1>

                <p className="text-sm text-text-secondary">
                    Enter your details, to log in to your account
                </p>
            </header>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-4"
                noValidate
            >
                <Input
                    label="Email"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    {...register('email', {
                        required: 'Email is required',
                        pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: 'Enter a valid email address',
                        },
                    })}
                    error={errors.email?.message}
                />

                <PasswordInput
                    autoComplete="current-password"
                    {...register('password', {
                        required: 'Password is required',
                    })}
                    error={errors.password?.message}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="auth-remember hidden lg:inline-flex">
                        <input
                            type="checkbox"
                            checked={false}
                            aria-disabled="true"
                            aria-describedby="login-soon-note"
                            onClick={event => { event.preventDefault(); explainUnavailable('Staying signed in for 30 days') }}
                            onChange={() => {}}
                        />
                        Remember for 30 days
                        <span className="settings-m-soon">Soon</span>
                    </label>
                    <Link
                        to="/forgot-password"
                        className="ml-auto text-sm text-[#0876b9] font-medium hover:underline focus-visible:underline"
                    >
                        Forgot password
                    </Link>
                </div>

                {unavailable && (
                    <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
                        {unavailable}
                    </p>
                )}

                {loginMutation.isError && (
                    <p role="alert" className="text-sm text-red-700">
                        {getApiError(loginMutation.error)}
                    </p>
                )}

                <div className="auth-submit-area space-y-4">
                    <Button type="submit" isLoading={loginMutation.isPending}>
                        <span className="lg:hidden">Login</span>
                        <span className="hidden lg:inline">Confirm</span>
                    </Button>
                    <p className="auth-switch-desktop">
                        Don’t have an account? <Link to="/signup">Create One</Link>
                    </p>

                    {/* Mobile (Figma App Design / Login 6119:2239) */}
                    <div className="lg:hidden flex flex-col items-center gap-2 pt-6">
                        <button
                            type="button"
                            className="auth-biometric"
                            aria-disabled="true"
                            aria-describedby="login-soon-note"
                            onClick={() => explainUnavailable('Biometric sign-in')}
                        >
                            <ScanFace size={24} aria-hidden="true" />
                            <span className="sr-only">Sign in with biometrics</span>
                        </button>
                        <span className="settings-m-soon !ml-0">Soon</span>
                    </div>
                    <p className="lg:hidden pt-10 text-center text-sm font-medium text-primary-dark">
                        Not Progress?{' '}
                        <button
                            type="button"
                            className="font-medium text-[#0876b9]"
                            aria-disabled="true"
                            aria-describedby="login-soon-note"
                            onClick={() => explainUnavailable('Switching between accounts')}
                        >
                            Switch Account
                        </button>
                    </p>
                    <p id="login-soon-note" className="sr-only">Not available yet.</p>
                </div>

            </form>
        </section>
    )
}