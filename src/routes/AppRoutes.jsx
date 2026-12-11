import { lazy, Suspense } from 'react'
import {
    Routes,
    Route,
    Link,
} from 'react-router-dom'

import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import ProtectedRoute from './ProtectedRoute'

const LoginPage = lazy(() => import('../features/auth/LoginPage'))
const SignupPage = lazy(() => import('../features/auth/SignupPage'))
const VerifyEmailPage = lazy(() => import('../features/auth/VerifyEmailPage'))
const CreatePasswordPage = lazy(() => import('../features/auth/CreatePasswordPage'))
const ForgotPasswordPage = lazy(() => import('../features/auth/ForgotPasswordPage'))

const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage'))
const SetupPage = lazy(() => import('../features/dashboard/SetUpPage'))
const KycPage = lazy(() => import('../features/kyc/KycPage'))
const SalaryPage = lazy(() => import('../features/salary/SalaryPage'))
const DestinationsPage = lazy(() => import('../features/destinations/DestinationsPage'))
const SplitRulesPage = lazy(() => import('../features/splits/SplitRulesPage'))
const TransactionsPage = lazy(() => import('../features/transactions/TransactionsPage'))
const SettingsPage = lazy(() => import('../features/settings/SettingsPage'))
const NotificationsPage = lazy(() => import('../features/notifications/NotificationsPage'))
const EntryPage = lazy(() => import('../features/auth/EntryPage'))

export default function AppRoutes() {
    return (
        <Suspense fallback={<main role="status" className="p-8 text-center">Loading page…</main>}>
        <Routes>

            <Route
                path="/"
                element={<EntryPage />}
            />

            {/* Authentication Routes */}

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
                    element={<ForgotPasswordPage />}
                />

            </Route>

            {/* Protected Application Routes */}

            <Route element={<ProtectedRoute />}>

                <Route element={<DashboardLayout />}>

                    <Route
                        path="/dashboard"
                        element={<DashboardPage />}
                    />

                    <Route
                        path="/setup"
                        element={<SetupPage />}
                    />

                    <Route
                        path="/kyc"
                        element={<KycPage />}
                    />

                    <Route
                        path="/salary"
                        element={<SalaryPage />}
                    />

                    <Route
                        path="/wallets"
                        element={<DestinationsPage />}
                    />

                    <Route
                        path="/beneficiaries"
                        element={<DestinationsPage />}
                    />

                    <Route
                        path="/split-rules"
                        element={<SplitRulesPage />}
                    />

                    <Route
                        path="/transactions"
                        element={<TransactionsPage />}
                    />

                    <Route
                        path="/settings"
                        element={<SettingsPage />}
                    />

                    <Route
                        path="/notifications"
                        element={<NotificationsPage />}
                    />

                </Route>

            </Route>

            {/* 404 Page */}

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
        </Suspense>
    )
}