import { useState } from 'react'

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import {
    getNotificationPreferences,
    updateNotificationPreferences,
} from './settingsService'

import Button from '../../components/ui/Button'
import getApiError from '../../utils/getApiError'

const preferenceFields = [
    ['salaryReceived', 'Salary Received'],
    ['splitCompleted', 'Split Completed'],
    ['transferUpdates', 'Transfer Updates'],
    ['accountUpdates', 'Account Updates'],
]

const channels = [
    ['email', 'Email'],
    ['push', 'Push'],
    ['sms', 'SMS'],
]

function PreferencesForm({ initialPreferences }) {
    const queryClient = useQueryClient()

    const [preferences, setPreferences] = useState(
        initialPreferences
    )

    const [message, setMessage] = useState('')

    const mutation = useMutation({
        mutationFn: updateNotificationPreferences,

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['notification-preferences'],
            })

            setMessage('Notification preferences saved.')
        },
    })

    function togglePreference(channel, field) {
        setMessage('')

        setPreferences(previous => ({
            ...previous,
            [channel]: {
                ...previous[channel],
                [field]: !previous[channel]?.[field],
            },
        }))
    }

    return (
        <section className="space-y-6">

            <div>

                <h2 className="text-xl font-semibold">
                    Notification Preferences
                </h2>

                <p className="mt-1 text-sm text-text-secondary">
                    Choose which account updates you receive.
                </p>

            </div>

            <div className="rounded-xl bg-primary-light p-4 text-sm text-primary-dark">
                Email delivery is currently supported.
                Push and SMS preferences may be stored,
                but delivery is not yet available.
            </div>

            {channels.map(([channel, label]) => (

                <section
                    key={channel}
                    className="rounded-2xl border border-gray-200 p-4"
                >

                    <h3 className="mb-4 font-semibold">
                        {label} Notifications
                    </h3>

                    <div className="divide-y divide-gray-100">

                        {preferenceFields.map(([field, title]) => (

                            <label
                                key={field}
                                className="flex cursor-pointer items-center justify-between gap-4 py-4 text-sm"
                            >

                                <span>{title}</span>

                                <input
                                    type="checkbox"
                                    checked={Boolean(
                                        preferences[channel]?.[field]
                                    )}
                                    onChange={() =>
                                        togglePreference(channel, field)
                                    }
                                    className="size-5 accent-primary"
                                />

                            </label>

                        ))}

                    </div>

                </section>

            ))}

            {mutation.isError && (

                <p role="alert" className="text-sm text-red-700">
                    {getApiError(mutation.error)}
                </p>

            )}

            {message && (

                <p role="status" className="text-sm text-green-700">
                    {message}
                </p>

            )}

            <Button
                isLoading={mutation.isPending}
                onClick={() => mutation.mutate(preferences)}
            >
                Save Preferences
            </Button>

        </section>
    )
}

export default function NotificationPreferences() {
    const query = useQuery({
        queryKey: ['notification-preferences'],
        queryFn: getNotificationPreferences,
    })

    if (query.isPending) {
        return <p>Loading preferences...</p>
    }

    if (query.isError) {
        return (
            <div className="space-y-4">

                <p role="alert" className="text-red-700">
                    {getApiError(query.error)}
                </p>

                <Button onClick={() => query.refetch()}>
                    Retry
                </Button>

            </div>
        )
    }

    const preferences =
        query.data?.preferences ??
        query.data?.data ??
        query.data

    if (!preferences?.email) {
        return (
            <p role="alert" className="text-red-700">
                Notification preferences could not be interpreted.
            </p>
        )
    }

    return (
        <PreferencesForm
            initialPreferences={preferences}
        />
    )
}