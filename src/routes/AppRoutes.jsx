import {
    Routes,
    Route,
    Navigate,
    Link,
} from 'react-router-dom'

import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'

import LoginPage from '../features/auth/LoginPage'
import SignupPage from '../features/auth/SignupPage'
import VerifyEmailPage from '../features/auth/VerifyEmailPage'
import CreatePasswordPage from '../features/auth/CreatePasswordPage'
import DashboardPage from '../features/dashboard/DashboardPage'

import PlaceholderPage from '../components/common/PlaceholderPage'
import ProtectedRoute from './ProtectedRoute'
import SetupPage from '../features/dashboard/SetUpPage'
import KycPage from '../features/kyc/KycPage'
import SalaryPage from '../features/salary/SalaryPage'
import DestinationsPage from '../features/destinations/DestinationsPage'
import SplitRulesPage from '../features/splits/SplitRulesPage'

export default function AppRoutes() {
    return (
        <Routes>

            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />

            <Route element={<AuthLayout />}>

                <Route path="/login" element={<LoginPage />} />

                <Route path="/signup" element={<SignupPage />} />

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
                                className="text-primary-dark underline"
                            >
                                Back to Login
                            </Link>
                        </section>
                    }
                />

            </Route>

            <Route element={<ProtectedRoute />}>

                <Route element={<DashboardLayout />}>

                    <Route
                        path="/dashboard"
                        element={<DashboardPage />}
                    />
                    <Route path="/setup" element={<SetupPage />} />

                   <Route path="/kyc" element={<KycPage />} />

                    <Route path="/salary" element={<SalaryPage />} />

                    <Route path="/wallets" element={<DestinationsPage />} />

                    <Route path="/beneficiaries" element={<DestinationsPage />} />

                    <Route
                        path="/split-rules"
                        element={<SplitRulesPage />}
                    />

                    <Route
                        path="/transactions"
                        element={<PlaceholderPage title="Transaction History" />}
                    />

                    <Route
                        path="/settings"
                        element={<PlaceholderPage title="Settings" />}
                    />

                    <Route
                        path="/notifications"
                        element={<PlaceholderPage title="Notifications" />}
                    />

                </Route>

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
                            className="text-primary-dark underline"
                        >
                            Go Home
                        </Link>
                    </main>
                }
            />

        </Routes>
    )
}