import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

import {
    Bell,
    BellOff,
    CheckCheck,
    Settings,
} from 'lucide-react'

import {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} from './notificationService'

import getApiError from '../../utils/getApiError'

export default function NotificationsPage() {
    const queryClient = useQueryClient()

    const [unreadOnly, setUnreadOnly] = useState(false)
    const [page, setPage] = useState(1)

    const query = useQuery({
        queryKey: ['notifications', unreadOnly, page],

        queryFn: () => getNotifications({
            page,
            limit: 20,
            unreadOnly,
        }),
    })

    const mutation = useMutation({
        mutationFn: id =>
            id
                ? markNotificationRead(id)
                : markAllNotificationsRead(),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['notifications'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
            ])
        },
    })

    const notifications = Array.isArray(query.data)
        ? query.data
        : query.data?.data ?? []

    const pagination = query.data?.pagination

    return (
        <section className="min-h-[calc(100dvh-63px)] bg-[#fbfdff] pb-5">

            <header className="flex flex-wrap items-center justify-between gap-4 py-5 lg:px-9">

                <div>

                    <h1 className="font-display text-2xl">
                        Notifications
                    </h1>

                    <div className="mt-2 flex gap-2 text-sm">

                        <Link
                            to="/dashboard"
                            className="text-[#0876b9]"
                        >
                            Dashboard
                        </Link>

                        <span className="text-[#bec2cc]">/</span>

                        <span className="text-[#727a90]">
                            Notifications
                        </span>

                    </div>

                </div>

                <Link
                    to="/settings"
                    className="flex items-center gap-2 rounded-xl border border-navigation-border bg-white px-4 py-3 text-sm"
                >
                    <Settings size={18} />
                    Preferences
                </Link>

            </header>

            <div className="rounded-[32px] border border-navigation-border bg-white p-4 lg:mx-5">

                <div className="mx-auto max-w-4xl space-y-5 wrap-anywhere">

                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <div className="flex rounded-xl bg-gray-100 p-1">

                            {[
                                [false, 'All'],
                                [true, 'Unread'],
                            ].map(([value, label]) => (

                                <button
                                    key={label}
                                    aria-pressed={unreadOnly === value}
                                    onClick={() => {
                                        setUnreadOnly(value)
                                        setPage(1)
                                    }}
                                    className={`rounded-lg px-4 py-2 text-sm ${
                                        unreadOnly === value
                                            ? 'bg-white shadow-sm'
                                            : ''
                                    }`}
                                >
                                    {label}
                                </button>

                            ))}

                        </div>

                        <button
                            disabled={
                                mutation.isPending ||
                                query.isPending ||
                                query.isError
                            }
                            onClick={() => mutation.mutate(null)}
                            className="flex items-center gap-2 text-sm text-[#0876b9] disabled:opacity-50"
                        >
                            <CheckCheck size={20} />
                            Mark all as read
                        </button>

                    </div>

                    {mutation.isError && (

                        <p role="alert" className="text-sm text-red-700">
                            {getApiError(mutation.error)}
                        </p>

                    )}

                    {query.isPending ? (

                        <p className="py-12 text-center">
                            Loading notifications...
                        </p>

                    ) : query.isError ? (

                        <div className="space-y-3 py-12 text-center">

                            <p className="text-red-700">
                                {getApiError(query.error)}
                            </p>

                            <button
                                onClick={() => query.refetch()}
                                className="underline"
                            >
                                Retry
                            </button>

                        </div>

                    ) : notifications.length === 0 ? (

                        <div className="space-y-3 py-16 text-center">

                            <BellOff
                                size={44}
                                className="mx-auto text-primary"
                            />

                            <h2 className="font-medium">
                                No notifications
                            </h2>

                            <p className="text-sm text-text-secondary">
                                You're all caught up.
                            </p>

                        </div>

                    ) : (

                        <div className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200">

                            {notifications.map(notification => {

                                const read =
                                    notification.isRead ??
                                    notification.read ??
                                    Boolean(notification.readAt)

                                return (

                                    <article
                                        key={notification.id}
                                        className={`flex items-start gap-4 p-5 ${
                                            read
                                                ? 'bg-white'
                                                : 'bg-primary-light/50'
                                        }`}
                                    >

                                        <span className="rounded-xl bg-primary-light p-3 text-primary-dark">
                                            <Bell size={20} />
                                        </span>

                                        <div className="min-w-0 flex-1 space-y-2">

                                            <h2 className="font-medium">
                                                {notification.title ?? 'Account Update'}
                                            </h2>

                                            <p className="break-words text-sm text-text-secondary">
                                                {notification.message ??
                                                    notification.body}
                                            </p>

                                            <p className="text-xs text-text-muted">

                                                {notification.createdAt
                                                    ? new Date(notification.createdAt)
                                                        .toLocaleString('en-GB')
                                                    : '—'}

                                            </p>

                                            {!read && (

                                                <button
                                                    disabled={mutation.isPending}
                                                    onClick={() =>
                                                        mutation.mutate(notification.id)
                                                    }
                                                    className="text-xs text-[#0876b9] underline"
                                                >
                                                    Mark as read
                                                </button>

                                            )}

                                        </div>

                                        {!read && (

                                            <span
                                                aria-label="Unread notification"
                                                className="mt-2 size-2.5 shrink-0 rounded-full bg-primary"
                                            />

                                        )}

                                    </article>

                                )
                            })}

                        </div>

                    )}

                    <div className="flex items-center justify-center gap-4 text-sm">

                        <button
                            disabled={page <= 1}
                            onClick={() => setPage(page - 1)}
                            className="rounded-lg bg-gray-100 px-3 py-2 disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <span>{page}</span>

                        <button
                            disabled={
                                page >= (pagination?.pages ?? 1)
                            }
                            onClick={() => setPage(page + 1)}
                            className="rounded-lg bg-gray-100 px-3 py-2 disabled:opacity-40"
                        >
                            Next
                        </button>

                    </div>

                </div>

            </div>

        </section>
    )
}