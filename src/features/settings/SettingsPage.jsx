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
    ArrowLeft,
    Copy,
    Landmark,
    ShieldPlus,
    Smartphone,
    ScanFace,
    Trash2,
} from 'lucide-react'

import { getProfile } from './settingsService'
import { getDashboardSummary } from '../dashboard/dashboardService'

import ProfileSettings from './ProfileSettings'
import SecuritySettings from './SecuritySettings'
import NotificationPreferences from './NotificationPreferences'
import DesktopSettings from './DesktopSettings'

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
    // Mobile follows Figma App Design / Profile: a menu page, then one sub-screen at a time.
    const [mobileView, setMobileView] = useState(null)
    const [copied, setCopied] = useState('')
    // Figma shows these, but the API has no endpoints for them yet. They stay
    // visible (as designed) and explain themselves instead of failing silently.
    const [unavailable, setUnavailable] = useState('')

    function explainUnavailable(feature) {
        setUnavailable(`${feature} isn’t available yet. The PaySplit API doesn’t support it in this version, so nothing has changed on your account.`)
    }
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

    const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Your account'
    const accountId = profileQuery.data?.accountId ?? profile?.accountId
    const avatar = profile?.profileImageUrl ?? profile?.avatarUrl
    const mobileTitles = { profile: 'Profile Details', security: 'Password', notifications: 'Notification' }

    function openMobile(id) {
        setUnavailable('')
        setActiveTab(id)
        setMobileView(id)
        window.scrollTo(0, 0)
    }

    async function copyAccountId() {
        try {
            await navigator.clipboard.writeText(accountId)
            setCopied('Account ID copied.')
        } catch {
            setCopied('Unable to copy. Please copy it manually.')
        }
    }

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

            {/* Mobile, Figma App Design / Profile (6385:15867 and sub-screens) */}
            <div className="settings-m lg:hidden">
                <div className="settings-m-bar">
                    {mobileView ? (
                        <button type="button" className="settings-m-back" onClick={() => { setMobileView(null); setUnavailable('') }} aria-label="Back to profile menu">
                            <ArrowLeft size={20} aria-hidden="true" />
                        </button>
                    ) : (
                        <Link to="/dashboard" className="settings-m-back" aria-label="Back to home">
                            <ArrowLeft size={20} aria-hidden="true" />
                        </Link>
                    )}
                    <h1 className={mobileView ? '' : 'is-centered'}>{mobileView ? mobileTitles[mobileView] : 'Profile'}</h1>
                </div>

                {unavailable && (
                    <p role="status" className="mb-3 flex items-start justify-between gap-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
                        <span>{unavailable}</span>
                        <button type="button" className="shrink-0 font-medium underline" onClick={() => setUnavailable('')}>Dismiss</button>
                    </p>
                )}

                {!mobileView && (
                    <div className="settings-m-menu">
                        <button type="button" className="settings-m-user" onClick={() => openMobile('profile')}>
                            {avatar
                                ? <img src={avatar} alt="" className="settings-m-avatar" />
                                : <span className="settings-m-avatar" aria-hidden="true">{fullName[0]?.toUpperCase()}</span>}
                            <span className="min-w-0 flex-1">
                                <strong>{fullName}</strong>
                                <span>{profile?.email ?? ''}</span>
                            </span>
                            <ChevronRight size={18} aria-hidden="true" />
                            <span className="sr-only">Edit profile details</span>
                        </button>
                        {accountId && (
                            <p className="settings-m-id">
                                Account ID: <b>{accountId}</b>
                                <button type="button" onClick={copyAccountId} aria-label="Copy account ID"><Copy size={14} aria-hidden="true" /></button>
                                <span role="status" className="sr-only">{copied}</span>
                            </p>
                        )}

                        <h2>Main</h2>
                        <ul>
                            <li><Link to="/salary"><Landmark size={18} aria-hidden="true" />Account Details<ChevronRight size={18} aria-hidden="true" /></Link></li>
                            <li><button type="button" onClick={() => openMobile('notifications')}><Bell size={18} aria-hidden="true" />Notification Preference<ChevronRight size={18} aria-hidden="true" /></button></li>
                            <li><Link to="/salary"><CalendarDays size={18} aria-hidden="true" />Salary &amp; Payday<ChevronRight size={18} aria-hidden="true" /></Link></li>
                        </ul>

                        <h2>Security</h2>
                        <ul>
                            <li><button type="button" onClick={() => openMobile('security')}><LockKeyhole size={18} aria-hidden="true" />Change Password<ChevronRight size={18} aria-hidden="true" /></button></li>
                            <li>
                                <button type="button" aria-disabled="true" aria-describedby="settings-soon-note" onClick={() => explainUnavailable('Two-factor authentication')}>
                                    <ShieldPlus size={18} aria-hidden="true" />2 Factor Authentication
                                    <span className="settings-m-soon">Soon</span>
                                    <ChevronRight size={18} aria-hidden="true" />
                                </button>
                            </li>
                            <li>
                                <button type="button" aria-disabled="true" aria-describedby="settings-soon-note" onClick={() => explainUnavailable('Device management')}>
                                    <Smartphone size={18} aria-hidden="true" />Device Management
                                    <span className="settings-m-soon">Soon</span>
                                    <ChevronRight size={18} aria-hidden="true" />
                                </button>
                            </li>
                            <li>
                                <button type="button" role="switch" aria-checked="false" aria-disabled="true" aria-describedby="settings-soon-note" onClick={() => explainUnavailable('Biometric sign-in')}>
                                    <ScanFace size={18} aria-hidden="true" />Biometrics
                                    <span className="settings-m-soon">Soon</span>
                                    <span className="ps-switch is-static" aria-hidden="true"><span /></span>
                                </button>
                            </li>
                            <li>
                                <Link to="/kyc">
                                    <ShieldCheck size={18} aria-hidden="true" />Identity Verification
                                    {kycStatus && <span className="settings-m-tag">{String(kycStatus).replaceAll('_', ' ')}</span>}
                                    <ChevronRight size={18} aria-hidden="true" />
                                </Link>
                            </li>
                        </ul>

                        <h2>Actions</h2>
                        <ul>
                            <li><button type="button" className="settings-m-danger" onClick={() => setConfirmLogout(true)}><LogOut size={18} aria-hidden="true" />Logout</button></li>
                            <li>
                                <button type="button" className="settings-m-danger" aria-disabled="true" aria-describedby="settings-soon-note" onClick={() => explainUnavailable('Account deletion')}>
                                    <Trash2 size={18} aria-hidden="true" />Delete Account
                                    <span className="settings-m-soon">Soon</span>
                                </button>
                            </li>
                        </ul>
                        <p id="settings-soon-note" className="text-xs text-text-secondary">
                            Items marked “Soon” are part of the design but not yet supported by the PaySplit API.
                        </p>
                    </div>
                )}
            </div>

            <header className="hidden lg:block py-5 lg:px-9">

                <h1 className="font-display text-2xl">
                    Profile &amp; Setting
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
                        Profile &amp; Setting
                    </span>

                </div>

            </header>

            <div className="hidden lg:block lg:mx-5">
                {profileQuery.isPending || dashboardQuery.isPending ? (
                    <p role="status" className="p-6">Loading profile...</p>
                ) : profileQuery.isError || dashboardQuery.isError ? (
                    <div className="space-y-4 p-6">
                        <p role="alert" className="text-red-700">{getApiError(profileQuery.error ?? dashboardQuery.error)}</p>
                        <Button onClick={() => { profileQuery.refetch(); dashboardQuery.refetch() }}>Retry</Button>
                    </div>
                ) : (
                    <DesktopSettings
                        profileData={profileQuery.data}
                        profile={profile}
                        kycStatus={kycStatus}
                        onLogout={() => setConfirmLogout(true)}
                    />
                )}
            </div>

            <div className={`${mobileView ? 'grid' : 'hidden'} lg:hidden settings-panel gap-6 lg:rounded-[32px] lg:border lg:border-navigation-border lg:bg-white p-0 lg:mx-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:p-6`}>

                <aside className="hidden lg:block space-y-2 rounded-[24px] bg-[#f9f9f9] p-3">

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

                <div className="settings-m-content mx-auto min-w-0 w-full max-w-2xl lg:p-6">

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