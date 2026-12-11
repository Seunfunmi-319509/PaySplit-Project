import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import {
    UserRound,
    ShieldCheck,
    LockKeyhole,
    Bell,
    CalendarDays,
    LogOut,
    ChevronRight,
} from 'lucide-react'

import { getProfile } from './settingsService'
import { getDashboardSummary } from '../dashboard/dashboardService'

import ProfileSettings from './ProfileSettings'
import SecuritySettings from './SecuritySettings'
import NotificationPreferences from './NotificationPreferences'

import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'

import useAuth from '../../hooks/useAuth'
import getApiError from '../../utils/getApiError'

const tabs = [
    ['profile', 'Personal Information', UserRound],
    ['security', 'Password & Security', LockKeyhole],
    ['notifications', 'Notifications', Bell],
]

export default function SettingsPage() {
    const navigate = useNavigate()
    const { endSession } = useAuth()

    const [activeTab, setActiveTab] = useState('profile')
    const [confirmLogout, setConfirmLogout] = useState(false)
    const [loggingOut, setLoggingOut] = useState(false)

    const profileQuery = useQuery({
        queryKey: ['profile'],
        queryFn: getProfile,
    })

    const dashboardQuery = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: getDashboardSummary,
    })

    const profile =
        profileQuery.data?.profile ??
        profileQuery.data?.user ??
        profileQuery.data?.data ??
        profileQuery.data

    const kycStatus =
        dashboardQuery.data?.onboarding?.kycStatus

    async function handleLogout() {
        setLoggingOut(true)

        try {
            await endSession()
        } finally {
            navigate('/login', { replace: true })
        }
    }

    return (
        <section className="min-h-[calc(100dvh-63px)] bg-[#fbfdff] pb-5">

            <header className="py-5 lg:px-9">

                <h1 className="font-display text-2xl">
                    Settings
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
                        Settings
                    </span>

                </div>

            </header>

            <div className="grid gap-6 rounded-[32px] border border-navigation-border bg-white p-4 lg:mx-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:p-6">

                <aside className="space-y-2 rounded-[24px] bg-[#f9f9f9] p-3">

                    {tabs.map(([id, label, TabIcon]) => (

                        <button
                            key={id}
                            aria-pressed={activeTab === id}
                            onClick={() => setActiveTab(id)}
                            className={`flex w-full items-center gap-3 rounded-xl p-4 text-left text-sm ${
                                activeTab === id
                                    ? 'bg-primary-light font-medium text-primary-dark'
                                    : 'hover:bg-white'
                            }`}
                        >

                            <TabIcon size={20} />

                            <span className="flex-1">
                                {label}
                            </span>

                            <ChevronRight size={16} />

                        </button>

                    ))}

                    <Link
                        to="/kyc"
                        className="flex items-center gap-3 rounded-xl p-4 text-sm hover:bg-white"
                    >

                        <ShieldCheck size={20} />

                        <span className="flex-1">
                            Identity Verification
                        </span>

                        <ChevronRight size={16} />

                    </Link>

                    <Link
                        to="/salary"
                        className="flex items-center gap-3 rounded-xl p-4 text-sm hover:bg-white"
                    >

                        <CalendarDays size={20} />

                        <span className="flex-1">
                            Salary Configuration
                        </span>

                        <ChevronRight size={16} />

                    </Link>

                    <button
                        onClick={() => setConfirmLogout(true)}
                        className="flex w-full items-center gap-3 rounded-xl p-4 text-sm text-red-700 hover:bg-red-50"
                    >

                        <LogOut size={20} />

                        Log Out

                    </button>

                </aside>

                <div className="mx-auto min-w-0 w-full max-w-2xl p-2 sm:p-6">

                    {activeTab === 'profile' && (

                        profileQuery.isPending ||
                        dashboardQuery.isPending ? (

                            <p>Loading profile...</p>

                        ) : profileQuery.isError ||
                            dashboardQuery.isError ? (

                            <div className="space-y-4">

                                <p role="alert" className="text-red-700">
                                    {getApiError(
                                        profileQuery.error ??
                                        dashboardQuery.error
                                    )}
                                </p>

                                <Button onClick={() => {
                                    profileQuery.refetch()
                                    dashboardQuery.refetch()
                                }}>
                                    Retry
                                </Button>

                            </div>

                        ) : (

                            <ProfileSettings
                                profile={profile}
                                kycStatus={kycStatus}
                            />

                        )

                    )}

                    {activeTab === 'security' && (
                        <SecuritySettings />
                    )}

                    {activeTab === 'notifications' && (
                        <NotificationPreferences />
                    )}

                </div>

            </div>

            {confirmLogout && (

                <Modal
                    title="Log Out"
                    onClose={() => setConfirmLogout(false)}
                    busy={loggingOut}
                >

                    <div className="space-y-5">

                        <p>
                            Are you sure you want to log out?
                        </p>

                        <div className="grid sm:grid-cols-2 gap-3">

                            <Button
                                variant="outline"
                                disabled={loggingOut}
                                onClick={() => setConfirmLogout(false)}
                            >
                                Cancel
                            </Button>

                            <Button
                                isLoading={loggingOut}
                                onClick={handleLogout}
                            >
                                Log Out
                            </Button>

                        </div>

                    </div>

                </Modal>

            )}

        </section>
    )
}