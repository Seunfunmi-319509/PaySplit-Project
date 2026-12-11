import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
    Outlet,
    useNavigate,
    useLocation,
} from 'react-router-dom'

import authSymbol from '../assets/figma/auth-symbol.svg'
import closeIcon from '../assets/figma/profile-close.svg'

import './auth-layout.css'

const LandingPage = lazy(() => import('../features/auth/LandingPage'))

export default function AuthLayout() {
    const navigate = useNavigate()
    const location = useLocation()
    const dialogRef = useRef(null)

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

    useEffect(() => {
        const dialog = dialogRef.current

        if (isDesktop && dialog && !dialog.open) {
            dialog.showModal()
        }

        return () => {
            if (dialog?.open) {
                dialog.close()
            }
        }
    }, [isDesktop])

    function handleClose() {
        navigate('/', { replace: true })
    }

    if (!isDesktop) {
        return (
            <main className="auth-mobile">
                <div className="auth-mobile-content">
                    <Outlet />
                </div>
            </main>
        )
    }

    return (
        <>
            <Suspense fallback={null}>
                <LandingPage />
            </Suspense>

            <dialog
                ref={dialogRef}
                aria-label="PaySplit authentication"
                onCancel={event => {
                    event.preventDefault()
                    handleClose()
                }}
                className="auth-desktop-dialog"
            >
                <div
                    className="auth-dialog-content"
                    key={location.pathname}
                >
                    <button
                        type="button"
                        aria-label="Close authentication"
                        onClick={handleClose}
                        className="auth-close"
                    >
                        <img src={closeIcon} alt="" />
                    </button>

                    <img
                        src={authSymbol}
                        alt=""
                        className="auth-symbol"
                    />

                    <Outlet />
                </div>
            </dialog>
        </>
    )
}