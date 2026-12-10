import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import useAuth from '../../hooks/useAuth'
import Button from '../../components/ui/Button'

export default function DashboardPage() {
    const navigate = useNavigate()
    const { user, endSession } = useAuth()
    const [isLoggingOut, setIsLoggingOut] = useState(false)
    const [logoutError, setLogoutError] = useState('')

    async function handleLogout() {
        setIsLoggingOut(true)

        try {
            await endSession()
            navigate('/login', { replace: true })
        } catch {
            setLogoutError(
                'Local session cleared, but server logout could not be confirmed.'
            )
            navigate('/login', { replace: true })
        } finally {
            setIsLoggingOut(false)
        }
    }

    return (
        <main className="min-h-dvh max-w-lg mx-auto p-6 space-y-6">

            <header>
                <h1 className="text-2xl font-semibold">
                    Welcome, {user?.firstName ?? 'there'}!
                </h1>

                <p className="text-text-secondary text-sm">
                    Welcome to PaySplit
                </p>
            </header>

            <section className="bg-primary-dark text-white p-6 rounded-2xl">
                <p className="text-sm">
                    Salary Account Balance
                </p>

                <h2 className="text-3xl font-semibold mt-3">
                    —
                </h2>

                <p className="text-sm mt-3">
                    Account balance integration coming next.
                </p>
            </section>

            {logoutError && (
                <p role="alert">{logoutError}</p>
            )}

            <Button
                variant="outline"
                onClick={handleLogout}
                isLoading={isLoggingOut}
            >
                Log Out
            </Button>

        </main>
    )
}