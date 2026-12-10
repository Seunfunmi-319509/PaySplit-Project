import {
    Routes,
    Route,
    Navigate,
    Link,
} from 'react-router-dom'

import AuthLayout from '../layouts/AuthLayout'

import LoginPage from '../features/auth/LoginPage'
import SignupPage from '../features/auth/SignupPage'
import VerifyEmailPage from '../features/auth/VerifyEmailPage'
import CreatePasswordPage from '../features/auth/CreatePasswordPage'
import DashboardPage from '../features/dashboard/DashboardPage'

import ProtectedRoute from './ProtectedRoute'

export default function AppRoutes() {
    return (
        <Routes>

            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />

            <Route element={<AuthLayout />}>

                <Route
                    path="/login"
                    element={<LoginPage />}
                />

                <Route
                    path="/signup"
                    element={<SignupPage />}
                />

                <Route
                    path="/verify-email"
                    element={<VerifyEmailPage />}
                />

                <Route
                    path="/create-password"
                    element={<CreatePasswordPage />}
                />

                <Route
                    path="/forgot-password"
                    element={
                        <section className="space-y-4">
                            <h1 className="text-xl font-semibold">
                                Forgot Password
                            </h1>

                            <Link
                                to="/login"
                                className="text-primary underline"
                            >
                                Back to Login
                            </Link>
                        </section>
                    }
                />

            </Route>

            <Route element={<ProtectedRoute />}>

                <Route
                    path="/dashboard"
                    element={<DashboardPage />}
                />

            </Route>

            <Route
                path="*"
                element={
                    <main className="p-8 text-center space-y-4">
                        <h1 className="text-2xl font-semibold">
                            Page Not Found
                        </h1>

                        <Link
                            to="/"
                            className="text-primary underline"
                        >
                            Go Home
                        </Link>
                    </main>
                }
            />

        </Routes>
    )
}