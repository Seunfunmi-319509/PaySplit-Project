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

// Figma: mobile "Notification" (6389:16794) shows one switch per channel;
// desktop "Profile & Setting" (6187:45479) shows channel tabs with a switch
// per update type. Both are real: the API stores every channel and update
// type (PUT /users/me/notification-preferences accepts partial updates).

const preferenceFields = [
    ['salaryReceived', 'Salary received'],
    ['splitCompleted', 'Salary split completed'],
    ['transferUpdates', 'Transfer updates (including failures)'],
    ['accountUpdates', 'Account and security updates'],
]

const channels = [
    ['push', 'Push Notification', 'Push Notifications'],
    ['sms', 'SMS Notification', 'SMS Alerts'],
    ['email', 'Email Notification', 'Email Notifications'],
]

function Switch({ checked, onChange, label, disabled }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={onChange}
            className="ps-switch"
        >
            <span aria-hidden="true" />
        </button>
    )
}

function PreferencesForm({ initialPreferences }) {
    const queryClient = useQueryClient()

    const [preferences, setPreferences] = useState(initialPreferences)
    const [tab, setTab] = useState('push')
    const [showDetail, setShowDetail] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const mutation = useMutation({
        mutationFn: updateNotificationPreferences,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['notification-preferences'] })
            setMessage('Notification preferences saved.')
        },
    })

    // Save immediately, and restore the previous state if the API rejects it.
    function save(next, change) {
        const previous = preferences
        setMessage('')
        setError('')
        setPreferences(next)
        mutation.mutate(change, {
            onError: requestError => {
                setPreferences(previous)
                setError(getApiError(requestError))
            },
        })
    }

    function channelOn(channel) {
        return preferenceFields.some(([field]) => preferences[channel]?.[field])
    }

    function toggleChannel(channel) {
        const value = !channelOn(channel)
        const update = Object.fromEntries(preferenceFields.map(([field]) => [field, value]))
        save({ ...preferences, [channel]: update }, { [channel]: update })
    }

    function toggleField(channel, field) {
        const update = { ...preferences[channel], [field]: !preferences[channel]?.[field] }
        save({ ...preferences, [channel]: update }, { [channel]: update })
    }

    const eventList = channel => (
        <ul className="ps-pref-list">
            {preferenceFields.map(([field, title]) => (
                <li key={field}>
                    <span id={`pref-${channel}-${field}`}>{title}</span>
                    <Switch
                        checked={Boolean(preferences[channel]?.[field])}
                        onChange={() => toggleField(channel, field)}
                        label={`${title}, ${channels.find(c => c[0] === channel)[2]}`}
                        disabled={mutation.isPending}
                    />
                </li>
            ))}
        </ul>
    )

    return (
        <section className="space-y-5">

            <div>
                <h2 className="text-xl font-semibold">Notification Preferences</h2>
                <p className="mt-1 text-sm text-text-secondary">Choose how PaySplit keeps you updated.</p>
            </div>

            {/* Mobile: one switch per channel */}
            <ul className="ps-pref-list ps-pref-channels lg:hidden">
                {channels.map(([channel, label]) => (
                    <li key={channel}>
                        <span>{label}</span>
                        <Switch
                            checked={channelOn(channel)}
                            onChange={() => toggleChannel(channel)}
                            label={label}
                            disabled={mutation.isPending}
                        />
                    </li>
                ))}
            </ul>

            <button
                type="button"
                className="text-sm font-medium text-[#0876b9] lg:hidden"
                aria-expanded={showDetail}
                aria-controls="pref-detail"
                onClick={() => setShowDetail(!showDetail)}
            >
                {showDetail ? 'Hide update types' : 'Choose which updates each channel sends'}
            </button>

            {/* Desktop tabs (always shown on desktop; on mobile behind the toggle above) */}
            <div id="pref-detail" className={showDetail ? 'space-y-3' : 'hidden lg:block lg:space-y-3'}>
                <div className="ps-pref-tabs" role="tablist" aria-label="Notification channel">
                    {channels.map(([channel, , tabLabel]) => (
                        <button
                            key={channel}
                            type="button"
                            role="tab"
                            id={`pref-tab-${channel}`}
                            aria-selected={tab === channel}
                            aria-controls={`pref-panel-${channel}`}
                            tabIndex={tab === channel ? 0 : -1}
                            onClick={() => setTab(channel)}
                            onKeyDown={event => {
                                const order = channels.map(c => c[0])
                                const index = order.indexOf(channel)
                                if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                                    const next = order[(index + (event.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length]
                                    setTab(next)
                                    document.getElementById(`pref-tab-${next}`)?.focus()
                                }
                            }}
                        >
                            {tabLabel}
                        </button>
                    ))}
                </div>
                <div role="tabpanel" id={`pref-panel-${tab}`} aria-labelledby={`pref-tab-${tab}`}>
                    {eventList(tab)}
                </div>
            </div>

            <p className="text-xs text-text-secondary">
                Email delivery is live. Push and SMS choices are saved now and apply when those channels launch.
                Security and legal notices are always sent.
            </p>

            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <p role="status" className="text-sm text-green-700">{message}</p>

        </section>
    )
}

export default function NotificationPreferences() {
    const query = useQuery({
        queryKey: ['notification-preferences'],
        queryFn: getNotificationPreferences,
    })

    if (query.isPending) {
        return <p role="status">Loading preferences...</p>
    }

    if (query.isError) {
        return (
            <div className="space-y-4">
                <p role="alert" className="text-red-700">{getApiError(query.error)}</p>
                <Button onClick={() => query.refetch()}>Retry</Button>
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

    return <PreferencesForm initialPreferences={preferences} />
}
