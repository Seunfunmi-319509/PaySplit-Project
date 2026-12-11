import { Link, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { CheckCircle2, Circle } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'

import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import PasswordInput from '../../components/ui/PasswordInput'
import { passwordRules, validatePassword } from '../../utils/passwordValidation'
import { holdPassword, clearPassword } from './pendingPassword'
import getApiError from '../../utils/getApiError'
import { signup } from './authService'

export default function SignupPage() {
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        control,
        getValues,
        formState: { errors },
    } = useForm({
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            confirmPassword: '',
        },
    })

    const password = useWatch({ control, name: 'password' }) ?? ''

    const signupMutation = useMutation({
        mutationFn: ({ password: newPassword, confirmPassword, ...account }) => {
            holdPassword(account.email, newPassword, confirmPassword)
            return signup(account)
        },

        onError: () => clearPassword(),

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
            password: data.password,
            confirmPassword: data.confirmPassword,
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

                <PasswordInput
                    autoComplete="new-password"
                    placeholder="Create a password"
                    {...register('password', {
                        required: 'Password is required',
                        validate: validatePassword,
                    })}
                    error={errors.password?.message}
                    aria-describedby="signup-password-rules"
                />

                <ul id="signup-password-rules" className="grid gap-1" aria-label="Password requirements">
                    {passwordRules.map(rule => {
                        const passed = rule.test(password)
                        return (
                            <li
                                key={rule.label}
                                className={`flex items-center gap-2 text-sm ${passed ? 'text-green-700' : 'text-text-muted'}`}
                            >
                                {passed ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                                {rule.label}
                                <span className="sr-only">{passed ? ' (met)' : ' (not met)'}</span>
                            </li>
                        )
                    })}
                </ul>

                <PasswordInput
                    label="Confirm Password"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    {...register('confirmPassword', {
                        required: 'Confirm your password',
                        validate: value => value === getValues('password') || 'Passwords do not match',
                    })}
                    error={errors.confirmPassword?.message}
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