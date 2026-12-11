import { useState, useEffect, useRef } from 'react'
import {
    Link,
    NavLink,
    useLocation,
    useNavigate,
} from 'react-router-dom'

import {
    ChevronDown,
    UserRound,
    Settings,
    LogOut,
    Wallet,
    Users,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

import logo from '../../assets/figma/logo.svg'
import searchIcon from '../../assets/figma/search.svg'
import notificationIcon from '../../assets/figma/notification.svg'

const navigation = [
    {
        label: 'Dashboard',
        path: '/dashboard',
    },
    {
        label: 'Transactions',
        path: '/transactions',
    },
    {
        label: 'Destination',
        path: '/wallets',
    },
    {
        label: 'Split Rules',
        path: '/split-rules',
    },
]

export default function DesktopNavigation() {
    const { user, endSession } = useAuth()

    const navigate = useNavigate()
    const location = useLocation()

    const [profileOpen, setProfileOpen] = useState(false)
    const [destinationOpen, setDestinationOpen] = useState(false)
    const [loggingOut, setLoggingOut] = useState(false)

    const profileRef = useRef(null)
    const destinationRef = useRef(null)

    useEffect(() => {
        function handleOutsideClick(event) {
            if (!profileRef.current?.contains(event.target)) {
                setProfileOpen(false)
            }

            if (!destinationRef.current?.contains(event.target)) {
                setDestinationOpen(false)
            }
        }

        function handleEscape(event) {
            if (event.key === 'Escape') {
                setProfileOpen(false)
                setDestinationOpen(false)
            }
        }

        document.addEventListener('pointerdown', handleOutsideClick)
        document.addEventListener('keydown', handleEscape)

        return () => {
            document.removeEventListener(
                'pointerdown',
                handleOutsideClick
            )

            document.removeEventListener(
                'keydown',
                handleEscape
            )
        }
    }, [])

    async function handleLogout() {
        setLoggingOut(true)

        try {
            await endSession()
        } catch {
            window.alert(
                'Signed out locally. Server logout could not be confirmed.'
            )
        } finally {
            navigate('/login', { replace: true })
            setLoggingOut(false)
        }
    }

    const destinationActive =
        location.pathname.startsWith('/wallets') ||
        location.pathname.startsWith('/beneficiaries')

    const utilityClass =
        'size-10 border border-navigation-border rounded-xl flex items-center justify-center hover:bg-gray-50'

    const dropdownClass =
        'absolute top-full right-0 mt-2 w-56 bg-white border border-navigation-border rounded-xl shadow-lg p-2 z-50'

    const dropdownItemClass =
        'flex items-center gap-3 px-3 py-3 text-sm rounded-lg hover:bg-primary-light w-full text-left'

    return (
        <header className="hidden lg:flex sticky top-0 z-40 h-[63px] bg-white border-b border-navigation-border px-9 items-center justify-between text-charcoal">

            {/* Brand */}
            <Link
                to="/dashboard"
                className="flex items-center gap-[9px] w-[216px] shrink-0"
            >
                <img
                    src={logo}
                    alt=""
                    width="30"
                    height="30"
                />

                <span className="text-base font-medium">
                    Paysplit
                </span>
            </Link>

            {/* Primary navigation */}
            <nav
                aria-label="Main navigation"
                className="flex items-center justify-center h-full"
            >
                {navigation.map(item => {
                    if (item.label === 'Destination') {
                        return (
                            <div
                                key={item.path}
                                ref={destinationRef}
                                className="relative h-full"
                            >
                                <button
                                    type="button"
                                    aria-expanded={destinationOpen}
                                    aria-controls="destination-dropdown"
                                    onClick={() =>
                                        setDestinationOpen(!destinationOpen)
                                    }
                                    className={`h-full px-3 text-sm border-b-4 ${
                                        destinationActive
                                            ? 'border-primary font-semibold'
                                            : 'border-transparent font-normal'
                                    }`}
                                >
                                    Destination
                                </button>

                                {destinationOpen && (
                                    <div
                                        id="destination-dropdown"
                                        className={dropdownClass}
                                    >
                                        <Link
                                            to="/wallets"
                                            onClick={() =>
                                                setDestinationOpen(false)
                                            }
                                            className={dropdownItemClass}
                                        >
                                            <Wallet size={18} />
                                            Wallets
                                        </Link>

                                        <Link
                                            to="/beneficiaries"
                                            onClick={() =>
                                                setDestinationOpen(false)
                                            }
                                            className={dropdownItemClass}
                                        >
                                            <Users size={18} />
                                            Beneficiaries
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )
                    }

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `h-full flex items-center px-3 text-sm border-b-4 whitespace-nowrap ${
                                    isActive
                                        ? 'border-primary font-semibold'
                                        : 'border-transparent font-normal'
                                }`
                            }
                        >
                            {item.label}
                        </NavLink>
                    )
                })}
            </nav>

            {/* Utility controls */}
            <div className="flex items-center justify-end gap-3 w-[216px] shrink-0">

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
                    aria-label="Notifications"
                    className={utilityClass}
                >
                    <img
                        src={notificationIcon}
                        alt=""
                        width="20"
                        height="20"
                    />
                </Link>

                {/* Profile */}
                <div
                    ref={profileRef}
                    className="relative"
                >
                    <button
                        type="button"
                        aria-label="Account menu"
                        aria-expanded={profileOpen}
                        aria-controls="profile-dropdown"
                        onClick={() =>
                            setProfileOpen(!profileOpen)
                        }
                        className="flex items-center gap-2 h-10 px-3 border border-navigation-border rounded-xl"
                    >
                        {user?.profileImageUrl ? (
                            <img
                                src={user.profileImageUrl}
                                alt=""
                                className="size-[23px] rounded-full object-cover"
                            />
                        ) : (
                            <span className="size-[23px] shrink-0 rounded-full bg-primary-light flex items-center justify-center text-primary-dark text-xs font-semibold">
                                {user?.firstName?.[0]?.toUpperCase() ?? 'U'}
                            </span>
                        )}

                        <span className="text-sm max-w-24 truncate">
                            {user?.firstName ?? 'Account'}
                        </span>
                    </button>

                    {profileOpen && (
                        <div
                            id="profile-dropdown"
                            className={dropdownClass}
                        >
                            <Link
                                to="/settings"
                                onClick={() => setProfileOpen(false)}
                                className={dropdownItemClass}
                            >
                                <UserRound size={18} />
                                My Profile
                            </Link>

                            <Link
                                to="/settings"
                                onClick={() => setProfileOpen(false)}
                                className={dropdownItemClass}
                            >
                                <Settings size={18} />
                                Settings
                            </Link>

                            <Link
                                to="/kyc"
                                onClick={() => setProfileOpen(false)}
                                className={dropdownItemClass}
                            >
                                <ChevronDown size={18} />
                                Verification
                            </Link>

                            <hr className="my-2 border-navigation-border" />

                            <button
                                type="button"
                                onClick={handleLogout}
                                disabled={loggingOut}
                                className={`${dropdownItemClass} text-red-600`}
                            >
                                <LogOut size={18} />

                                {loggingOut
                                    ? 'Signing out...'
                                    : 'Log Out'}
                            </button>
                        </div>
                    )}
                </div>

            </div>

        </header>
    )
}