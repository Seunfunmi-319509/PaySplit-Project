import { lazy, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'

import useAuth from '../../hooks/useAuth'

const LandingPage = lazy(() => import('./LandingPage'))
const SplashPage = lazy(() => import('./SplashPage'))

export default function EntryPage() {
    const {
        isAuthenticated,
        isInitializing,
        sessionError,
    } = useAuth()

    const [isDesktop, setIsDesktop] = useState(
        () => window.matchMedia('(min-width: 1024px)').matches
    )

    useEffect(() => {
        const mediaQuery = window.matchMedia(
            '(min-width: 1024px)'
        )

        function handleChange(event) {
            setIsDesktop(event.matches)
        }

        mediaQuery.addEventListener('change', handleChange)

        return () => {
            mediaQuery.removeEventListener(
                'change',
                handleChange
            )
        }
    }, [])

    if (isInitializing) {
        return (
            <main className="min-h-dvh flex items-center justify-center">
                <p role="status">Loading PaySplit...</p>
            </main>
        )
    }

    if (sessionError) {
        return <Navigate to="/dashboard" replace />
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />
    }

    return isDesktop
        ? <LandingPage />
        : <SplashPage />
}