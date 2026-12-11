import {
    Routes,
    Route,
    Link,
} from 'react-router-dom'

import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import ProtectedRoute from './ProtectedRoute'

import LoginPage from '../features/auth/LoginPage'
import SignupPage from '../features/auth/SignupPage'
import VerifyEmailPage from '../features/auth/VerifyEmailPage'
import CreatePasswordPage from '../features/auth/CreatePasswordPage'
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage'

import DashboardPage from '../features/dashboard/DashboardPage'
import SetupPage from '../features/dashboard/SetUpPage'
import KycPage from '../features/kyc/KycPage'
import SalaryPage from '../features/salary/SalaryPage'
import DestinationsPage from '../features/destinations/DestinationsPage'
import SplitRulesPage from '../features/splits/SplitRulesPage'
import TransactionsPage from '../features/transactions/TransactionsPage'
import SettingsPage from '../features/settings/SettingsPage'
import NotificationsPage from '../features/notifications/NotificationsPage'
import EntryPage from '../features/auth/EntryPage'

export default function AppRoutes() {
    return (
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
    )
}