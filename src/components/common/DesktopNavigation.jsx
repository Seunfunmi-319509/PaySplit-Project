import { useState, useRef } from 'react'
import {
    Link,
    NavLink,
    useLocation,
} from 'react-router-dom'

import { useQuery } from '@tanstack/react-query'

import useAuth from '../../hooks/useAuth'

import { getDashboardSummary } from '../../features/dashboard/dashboardService'
import { getProfile } from '../../features/settings/settingsService'

import AccountOverlay from './AccountOverlay'

import logo from '../../assets/figma/logo.svg'
import searchIcon from '../../assets/figma/search.svg'
import notificationIcon from '../../assets/figma/notification.svg'

const navigation = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Transactions', path: '/transactions' },
    { label: 'Destination', path: '/wallets' },
    { label: 'Split Rules', path: '/split-rules' },
]

export default function DesktopNavigation() {
    const { user } = useAuth()
    const location = useLocation()

    const [profileOpen, setProfileOpen] = useState(false)
    const accountButton = useRef(null)

    const summaryQuery = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: getDashboardSummary,
    })

    const profileQuery = useQuery({
        queryKey: ['profile'],
        queryFn: getProfile,
    })

    const summary = summaryQuery.data

    const profile =
        profileQuery.data?.profile ??
        profileQuery.data?.user ??
        profileQuery.data?.data ??
        profileQuery.data ??
        user

    const unreadCount = summary?.unreadNotifications ?? 0

    const profileImage =
        profile?.profileImageUrl ?? profile?.avatarUrl

    const firstName =
        profile?.firstName ?? user?.firstName ?? 'Account'

    const utilityClass = `
        relative size-10 shrink-0
        border border-navigation-border rounded-xl
        flex items-center justify-center
        hover:bg-gray-50
    `

    return (
        <>
            <header className="
                hidden lg:flex sticky top-0 z-40
                h-[63px] w-full
                bg-white border-b border-navigation-border
                px-5 xl:px-9
                items-center justify-between
                gap-3 text-charcoal
            ">
                <Link
                    to="/dashboard"
                    className="
                        flex flex-1 items-center
                        gap-[9px] min-w-0
                    "
                >
                    <img
                        src={logo}
                        alt=""
                        width="30"
                        height="30"
                        className="shrink-0"
                    />

                    <span className="text-base font-medium">
                        Paysplit
                    </span>
                </Link>

                <nav
                    aria-label="Main navigation"
                    className="
                        flex shrink-0 items-center
                        justify-center h-full
                    "
                >
                    {navigation.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => {
                                const active =
                                    isActive ||
                                    (
                                        item.path === '/wallets' &&
                                        location.pathname.startsWith(
                                            '/beneficiaries'
                                        )
                                    )

                                return `
                                    h-full flex items-center
                                    px-2 xl:px-3
                                    text-sm border-b-4
                                    whitespace-nowrap
                                    ${active
                                        ? 'border-primary font-semibold'
                                        : 'border-transparent font-normal'}
                                `
                            }}
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="
                    flex flex-1 min-w-0
                    items-center justify-end
                    gap-2 xl:gap-3
                ">
                    <Link
                        to="/transactions?search=true"
                        aria-label="Search transactions"
                        className={utilityClass}
                    >
                        <img
                            src={searchIcon}
                            alt=""
                            width="20"
                            height="20"
                        />
                    </Link>

                    <Link
                        to="/notifications"
                        aria-label={`Notifications, ${unreadCount} unread`}
                        className={utilityClass}
                    >
                        <img
                            src={notificationIcon}
                            alt=""
                            width="20"
                            height="20"
                        />

                        {unreadCount > 0 && (
                            <span className="
                                absolute -top-1 -right-1
                                min-w-[18px] h-[18px]
                                rounded-full bg-red-600
                                text-white text-[10px]
                                font-semibold px-1
                                flex items-center justify-center
                            ">
                                {unreadCount > 99
                                    ? '99+'
                                    : unreadCount}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-expanded={profileOpen}
                        ref={accountButton}
                        onClick={() => setProfileOpen(true)}
                        className="
                            flex items-center gap-2
                            h-10 px-3 min-w-0
                            border border-navigation-border
                            rounded-xl
                        "
                    >
                        <span className="sr-only">Account menu for </span>
                        {profileImage ? (
                            <img
                                src={profileImage}
                                alt=""
                                className="
                                    size-[23px] shrink-0
                                    rounded-full object-cover
                                "
                            />
                        ) : (
                            <span className="
                                size-[23px] shrink-0
                                rounded-full bg-primary-light
                                flex items-center justify-center
                                text-primary-dark text-xs
                                font-semibold
                            ">
                                {firstName[0]?.toUpperCase() ?? 'U'}
                            </span>
                        )}

                        <span className="
                            text-sm max-w-24 truncate
                            hidden xl:block
                        ">
                            {firstName}
                        </span>
                    </button>
                </div>
            </header>

            {profileOpen && (
                <AccountOverlay
                    profile={profile}
                    summary={summary}
                    onClose={() => {
                        setProfileOpen(false)
                        // Return focus to the trigger (WCAG 2.4.3).
                        requestAnimationFrame(() => accountButton.current?.focus())
                    }}
                />
            )}
        </>
    )
}