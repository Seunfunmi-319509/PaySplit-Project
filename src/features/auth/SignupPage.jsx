import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'

import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import getApiError from '../../utils/getApiError'
import { signup } from './authService'

export default function SignupPage() {
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
        },
    })

    const signupMutation = useMutation({
        mutationFn: signup,

        onSuccess: (response, variables) => {
            navigate('/verify-email', {
                state: {
                    email: response.email || variables.email,
                    resendAvailableInSeconds:
                        response.resendAvailableInSeconds ??
                        response.resendAvailableinSeconds ??
                        60,
                },
            })
        },
    })

    function onSubmit(data) {
        signupMutation.mutate({
            firstName: data.firstName.trim(),
            lastName: data.lastName.trim(),
            email: data.email.trim(),
        })
    }

    return (
        <section className="flex flex-col gap-8">

            <p className="auth-switch-mobile">
                Already have an account?{' '}
                <Link to="/login">Log In</Link>
            </p>

            <header className="text-center space-y-1">
                <h1 className="text-xl font-semibold">
                    Create an account
                </h1>

                <p className="text-sm text-text-secondary">
                    Enter your details to create your account
                </p>
            </header>

            <form
                className="flex flex-col gap-4"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <div className="auth-name-fields">
                    <Input
                        label="First Name"
                        placeholder="Enter first name"
                        autoComplete="given-name"
                        {...register('firstName', {
                            required: 'First name is required',
                            validate: value =>
                                value.trim().length > 0 ||
                                'First name is required',
                        })}
                        error={errors.firstName?.message}
                    />

                    <Input
                        label="Last Name"
                        placeholder="Enter last name"
                        autoComplete="family-name"
                        {...register('lastName', {
                            required: 'Last name is required',
                            validate: value =>
                                value.trim().length > 0 ||
                                'Last name is required',
                        })}
                        error={errors.lastName?.message}
                    />
                </div>

                <Input
                    label="Email Address"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    {...register('email', {
                        required: 'Email address is required',
                        pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: 'Enter a valid email address',
                        },
                    })}
                    error={errors.email?.message}
                />

                {signupMutation.isError && (
                    <p
                        role="alert"
                        className="text-sm text-red-700 bg-red-50 p-3 rounded-xl"
                    >
                        {getApiError(signupMutation.error)}
                    </p>
                )}

                <div className="auth-submit-area space-y-3">
                    <Button
                        type="submit"
                        isLoading={signupMutation.isPending}
                    >
                        <span className="lg:hidden">
                            Sign Up
                        </span>

                        <span className="hidden lg:inline">
                            Confirm
                        </span>
                    </Button>

                    <p className="auth-switch-desktop">
                        Already have an account?{' '}
                        <Link to="/login">Sign in</Link>
                    </p>
                </div>
            </form>
        </section>
    )
}