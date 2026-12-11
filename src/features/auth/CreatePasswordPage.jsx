import {
    useLocation,
    useNavigate,
    Navigate,
} from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { useForm, useWatch } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { CheckCircle2, Circle } from 'lucide-react'

import Button from '../../components/ui/Button'
import PasswordInput from '../../components/ui/PasswordInput'
import getApiError from '../../utils/getApiError'

import {
    passwordRules,
    validatePassword,
} from '../../utils/passwordValidation'

import { setPassword } from './authService'

export default function CreatePasswordPage() {
    const navigate = useNavigate()
    const { establishSession } = useAuth()
    const location = useLocation()
    const setupToken = location.state?.setupToken

    const {
        register,
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            password: '',
            confirmPassword: '',
        },
    })

    const password = useWatch({
        control,
        name: 'password',
    })

    const passwordMutation = useMutation({
    mutationFn: async data => {
        const response = await setPassword(data, setupToken)

        establishSession(response)

        return response
    },

    onSuccess: () => {
        reset()
        navigate('/dashboard', { replace: true })
    },
    })

    function onSubmit(data) {
        passwordMutation.mutate({
            password: data.password,
            confirmPassword: data.confirmPassword,
        })
    }

    if (!setupToken) {
        return <Navigate to="/login" replace />
    }

    return (
        <section className="flex flex-col gap-8">

            <header className="text-center space-y-2">
                <h1 className="text-xl font-semibold">
                    Create Password
                </h1>

                <p className="text-sm text-text-secondary">
                    Create a secure password for your account.
                </p>
            </header>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-4"
                noValidate
            >
                <PasswordInput
                    label="Password"
                    autoComplete="new-password"
                    {...register('password', {
                        required: 'Password is required',
                        validate: validatePassword,
                    })}
                    error={errors.password?.message}
                />

                <div className="flex flex-col gap-2">
                    {passwordRules.map(rule => {
                        const passed = rule.test(password)

                        return (
                            <div
                                key={rule.label}
                                className={`flex items-center gap-2 text-sm ${
                                    passed
                                        ? 'text-green-700'
                                        : 'text-text-muted'
                                }`}
                            >
                                {passed
                                    ? <CheckCircle2 size={16} />
                                    : <Circle size={16} />
                                }

                                {rule.label}
                            </div>
                        )
                    })}
                </div>

                <PasswordInput
                    label="Confirm Password"
                    autoComplete="new-password"
                    {...register('confirmPassword', {
                        required: 'Please confirm your password',
                        validate: value =>
                            value === getValues('password') ||
                            'Passwords do not match',
                    })}
                    error={errors.confirmPassword?.message}
                />

                {passwordMutation.isError && (
                    <p
                        role="alert"
                        className="text-sm text-red-700"
                    >
                        {getApiError(passwordMutation.error)}
                    </p>
                )}

                <Button
                    type="submit"
                    isLoading={passwordMutation.isPending}
                >
                    Create Password
                </Button>
            </form>

        </section>
    )
}