import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
    return (
        <main className="min-h-dvh bg-page flex justify-center">
            <div
                className="
                    w-full max-w-[390px]
                    min-h-dvh px-4 py-8
                    flex flex-col
                    sm:justify-center
                "
            >
                <Outlet />
            </div>
        </main>
    )
}

