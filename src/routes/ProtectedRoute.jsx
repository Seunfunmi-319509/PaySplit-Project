import { Navigate, Outlet } from 'react-router-dom'

import useAuth from '../hooks/useAuth'

export default function ProtectedRoute() {
    const {
        isAuthenticated,
        isInitializing,
        sessionError,
    } = useAuth()

    if (isInitializing) {
        return (
            <main className="min-h-dvh flex items-center justify-center">
                <p role="status">
                    Loading your account...
                </p>
            </main>
        )
    }

    if (sessionError) {
        return (
            <main className="min-h-dvh flex flex-col gap-4 items-center justify-center">

                <p role="alert">
                    Unable to load your account.
                </p>

                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="text-primary-dark underline"
                >
                    Try Again
                </button>

            </main>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    return <Outlet />
}