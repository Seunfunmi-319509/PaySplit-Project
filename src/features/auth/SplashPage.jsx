import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import splashLogo from '../../assets/figma/landing/splash-logo.svg'

export default function SplashPage() {
    const navigate = useNavigate()

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            navigate('/login', { replace: true })
        }, 5000)

        return () => window.clearTimeout(timeout)
    }, [navigate])

    return (
        <main
            className="
                min-h-dvh w-full
                bg-primary
                flex items-center justify-center
                p-4
            "
            aria-label="PaySplit welcome screen"
        >
            <img
                src={splashLogo}
                alt="PaySplit"
                width={80}
                height={80}
            />
        </main>
    )
}