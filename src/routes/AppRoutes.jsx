import {
    Routes,
    Route,
    Navigate,
    Link
} from 'react-router-dom'

import AuthLayout from '../layouts/AuthLayout'
import LoginPage from '../features/auth/LoginPage'
import SignupPage from '../features/auth/SignupPage'

export default function AppRoutes() {
    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />

                <Route path="/signup" element={<SignupPage />} />

                <Route
                    path="/forgot-password"
                    element={
                        <section className="space-y-4">
                            <h1 className="text-xl font-semibold">
                                Password Recovery
                            </h1>

                            <p>Password recovery is coming next.</p>

                            <Link
                                to="/login"
                                className="text-primary-dark underline"
                            >
                                Back to Login
                            </Link>
                        </section>
                    }
                />
            </Route>

            <Route
                path="*"
                element={
                    <main className="min-h-screen flex flex-col items-center justify-center gap-4">
                        <h1 className="text-3xl font-bold">404</h1>
                        <p>Page not found</p>
                        <Link
                            to="/login"
                            className="text-primary-dark underline"
                        >
                            Return to Login
                        </Link>
                    </main>
                }
            />
        </Routes>
    )
}