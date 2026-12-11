import { useState } from 'react'
import DesktopNavigation from '../components/common/DesktopNavigation'
import {
    NavLink,
    Link,
    Outlet,
    useNavigate,
} from 'react-router-dom'

import {
    House,
    Wallet,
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

const mobileNavigation = navigation.filter(
    item => item.label !== 'Beneficiaries'
)

export default function DashboardLayout() {
    const { user, endSession } = useAuth()
    const navigate = useNavigate()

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
        <div className="min-h-dvh bg-page">

            {/* Desktop sidebar */}
            <DesktopNavigation/>

            <div>

                {/* Application header */}
                <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-gray-200">

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">

                        <div className="flex items-center gap-3">

                            <button
                                type="button"
                                onClick={() => setMenuOpen(!menuOpen)}
                                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                                aria-expanded={menuOpen}
                                aria-controls="mobile-menu"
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
                                Pay<span className="text-primary">Split</span>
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
                                className="flex items-center gap-3 p-3 text-red-600"
                            >
                                <LogOut size={20} />
                                Log Out
                            </button>
                        </nav>
                    )}

                </header>

                {/* Page content */}
                <main className="w-full mx-auto p-4 sm:p-6 lg:p-0 pb-28 lg:pb-0">
                    <Outlet />
                </main>

            </div>

            {/* Mobile bottom navigation */}
            <nav
                aria-label="Bottom navigation"
                className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 flex justify-around px-1 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]"
            >
                {mobileNavigation.map(item => {
                    const Icon = item.icon

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex flex-col items-center justify-center gap-1 flex-1 min-w-0 text-[10px] font-medium ${
                                    isActive
                                        ? 'text-primary-dark'
                                        : 'text-text-muted'
                                }`
                            }
                        >
                            <Icon size={22} />
                            {item.label}
                        </NavLink>
                    )
                })}
            </nav>

        </div>
    )
}