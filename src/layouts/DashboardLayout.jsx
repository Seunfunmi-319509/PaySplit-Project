import { useRef, useState } from 'react'
import DesktopNavigation from '../components/common/DesktopNavigation'
import {
    NavLink,
    Link,
    Outlet,
    useNavigate,
    useLocation,
} from 'react-router-dom'

import {
    House,
    Wallet,
    CreditCard,
    Users,
    ChartPie,
    History,
    Settings,
    Bell,
    LogOut,
    Menu,
    X,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

const navigation = [
    { label: 'Home', path: '/dashboard', icon: House },
    { label: 'Wallets', path: '/wallets', icon: Wallet },
    { label: 'Beneficiaries', path: '/beneficiaries', icon: Users },
    { label: 'Split Rules', path: '/split-rules', icon: ChartPie },
    { label: 'History', path: '/transactions', icon: History },
    { label: 'Settings', path: '/settings', icon: Settings },
]

const mobileNavigation = [
    { label: 'Home', path: '/dashboard', icon: House },
    { label: 'History', path: '/transactions', icon: History },
    { label: 'Destination', path: '/wallets', icon: CreditCard },
    { label: 'Split Rules', path: '/split-rules', icon: ChartPie },
]

// Mobile tab roots follow the Figma app frames: no menu bar on Home and
// History, a plain centred title on Destination and Split Rules.
const mobileTabTitles = {
    '/dashboard': null,
    '/transactions': null,
    '/wallets': 'Destination',
    '/beneficiaries': 'Destination',
    '/split-rules': 'Split Rules',
    '/settings': null,
    '/kyc': null,
}

// Focused flows hide the bottom tab bar on mobile, as in the Figma KYC frames.
const focusedRoutes = ['/kyc']

export default function DashboardLayout() {
    const { user, endSession } = useAuth()
    const menuButton = useRef(null)
    const { pathname } = useLocation()
    const navigate = useNavigate()

    const isTabRoot = pathname in mobileTabTitles
    const tabTitle = mobileTabTitles[pathname]

    const [menuOpen, setMenuOpen] = useState(false)
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    async function handleLogout() {
        setIsLoggingOut(true)

        try {
            await endSession()
        } catch {
            // Local session is cleared by AuthProvider.
            window.alert(
                'Signed out locally. Server logout could not be confirmed.'
            )
        } finally {
            navigate('/login', { replace: true })
            setIsLoggingOut(false)
        }
    }

    return (
        <div className="app-shell min-h-dvh bg-page" data-tab-root={isTabRoot ? pathname.slice(1) : undefined}>
            <a href="#content" className="skip-link">Skip to content</a>

            {/* Desktop sidebar */}
            <DesktopNavigation/>

            <div>

                {/* Application header */}
                <header
                    className={`lg:hidden sticky top-0 z-30 bg-white border-b border-gray-200 ${isTabRoot ? 'hidden' : ''}`}
                    onKeyDown={event => {
                        if (menuOpen && event.key === 'Escape') {
                            setMenuOpen(false)
                            menuButton.current?.focus()
                        }
                    }}
                    onBlur={event => {
                        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
                    }}
                >

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">

                        <div className="flex items-center gap-3">

                            <button
                                type="button"
                                ref={menuButton}
                                onClick={() => setMenuOpen(!menuOpen)}
                                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                                aria-expanded={menuOpen}
                                aria-controls={menuOpen ? 'mobile-menu' : undefined}
                                className="lg:hidden p-2"
                            >
                                {menuOpen
                                    ? <X size={24} />
                                    : <Menu size={24} />
                                }
                            </button>

                            <Link
                                to="/dashboard"
                                className="lg:hidden font-bold text-xl text-primary-dark"
                            >
                                Pay<span className="text-[#0876b9]">Split</span>
                            </Link>

                            <span className="hidden lg:block text-sm text-text-secondary">
                                Manage your salary smarter
                            </span>

                        </div>

                        <div className="flex items-center gap-4">

                            <Link
                                to="/notifications"
                                aria-label="Notifications"
                                className="p-2 text-primary-dark"
                            >
                                <Bell size={23} />
                            </Link>

                            <Link
                                to="/settings"
                                aria-label="Account settings"
                                className="w-10 h-10 rounded-full bg-primary-light text-primary-dark flex items-center justify-center font-semibold"
                            >
                                {user?.firstName?.[0]?.toUpperCase() ?? 'U'}
                            </Link>

                        </div>
                    </div>

                    {menuOpen && (
                        <nav
                            id="mobile-menu"
                            aria-label="Mobile menu"
                            className="lg:hidden p-4 border-t border-gray-200 flex flex-col gap-2"
                        >
                            {navigation.map(item => {
                                const Icon = item.icon

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-3 p-3 rounded-xl text-primary-dark hover:bg-primary-light"
                                    >
                                        <Icon size={20} />
                                        {item.label}
                                    </NavLink>
                                )
                            })}

                            <button
                                type="button"
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                className="flex items-center gap-3 p-3 text-red-700"
                            >
                                <LogOut size={20} />
                                Log Out
                            </button>
                        </nav>
                    )}

                </header>

                {tabTitle && (
                    <div className="m-tab-bar lg:hidden" aria-hidden="true">
                        {tabTitle}
                    </div>
                )}

                {/* Page content */}
                <main id="content" tabIndex={-1} className="w-full mx-auto px-4 pt-4 sm:px-6 lg:p-0">
                    <Outlet />
                </main>

            </div>

            {/* Mobile bottom navigation */}
            <nav
                aria-label="Bottom navigation"
                className={`mobile-dock lg:hidden ${focusedRoutes.includes(pathname) ? 'is-hidden' : ''}`}
            >
                {mobileNavigation.map(item => {
                    const Icon = item.icon

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive || (item.path === '/wallets' && pathname === '/beneficiaries')
                                    ? 'current' : ''
                            }
                        >
                            <Icon size={24} />
                            {item.label}
                        </NavLink>
                    )
                })}
            </nav>

        </div>
    )
}