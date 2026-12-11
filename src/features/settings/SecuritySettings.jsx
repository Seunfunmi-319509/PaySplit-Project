import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'

import { changePassword } from './settingsService'

import PasswordInput from '../../components/ui/PasswordInput'
import Button from '../../components/ui/Button'

import getApiError from '../../utils/getApiError'

export default function SecuritySettings() {
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const mutation = useMutation({
        mutationFn: changePassword,

        onSuccess: () => {
            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')

            setMessage('Password changed successfully.')
        },

        onError: requestError => {
            setError(getApiError(requestError))
        },
    })

    function handleSubmit(event) {
        event.preventDefault()

        setError('')
        setMessage('')

        if (
            newPassword.length < 8 ||
            !/[A-Z]/.test(newPassword) ||
            !/[a-z]/.test(newPassword) ||
            !/\d/.test(newPassword) ||
            !/[^A-Za-z0-9\s]/.test(newPassword)
        ) {
            setError(
                'Use at least eight characters, including uppercase, lowercase, a number and a special character.'
            )

            return
        }

        if (newPassword !== confirmPassword) {
            setError('The new passwords do not match.')
            return
        }

        if (newPassword === currentPassword) {
            setError('Choose a different password.')
            return
        }

        mutation.mutate({
            currentPassword,
            newPassword,
            confirmPassword,
        })
    }

    return (
        <section className="space-y-6">

            <div>

                <h2 className="text-xl font-semibold">
                    Change Password
                </h2>

                <p className="mt-1 text-sm text-text-secondary">
                    Keep your PaySplit account secure.
                </p>

            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >

                <PasswordInput
                    label="Current Password"
                    value={currentPassword}
                    onChange={event =>
                        setCurrentPassword(event.target.value)
                    }
                    autoComplete="current-password"
                    required
                />

                <PasswordInput
                    label="New Password"
                    value={newPassword}
                    onChange={event =>
                        setNewPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    required
                />

                <PasswordInput
                    label="Confirm New Password"
                    value={confirmPassword}
                    onChange={event =>
                        setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    required
                />

                <p className="text-xs leading-5 text-text-secondary">
                    Your password must contain at least eight
                    characters, an uppercase letter, a lowercase
                    letter, a number and a special character.
                </p>

                {error && (

                    <p role="alert" className="text-sm text-red-700">
                        {error}
                    </p>

                )}

                {message && (

                    <p role="status" className="text-sm text-green-700">
                        {message}
                    </p>

                )}

                <Button
                    type="submit"
                    isLoading={mutation.isPending}
                >
                    Change Password
                </Button>

            </form>

        </section>
    )
}