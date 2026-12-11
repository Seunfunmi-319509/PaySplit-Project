import { Link, useNavigate } from 'react-router-dom'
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

                <Link
                    to="/forgot-password"
                    className="self-end text-sm text-[#0876b9] font-medium hover:underline focus-visible:underline"
                >
                    Forgot password
                </Link>

                {loginMutation.isError && (
                    <p role="alert" className="text-sm text-red-600">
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
                </div>

            </form>
        </section>
    )
}