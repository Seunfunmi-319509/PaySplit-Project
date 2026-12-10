import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import PasswordInput from '../../components/ui/PasswordInput'

export default function LoginPage() {
    return (
        <section className="flex flex-col gap-8">
            <p className="text-sm text-right text-primary-dark">
                Don’t have an account?{' '}
                <Link
                    to="/signup"
                    className="font-medium underline"
                >
                    Sign Up
                </Link>
            </p>

            <header className="text-center space-y-1">
                <h1 className="text-xl font-semibold">
                    Welcome back!
                </h1>

                <p className="text-sm text-text-secondary">
                    Enter your details, to log in to your account
                </p>
            </header>

            <form
                className="flex flex-col gap-4"
                onSubmit={event => event.preventDefault()}
            >
                <Input
                    label="Email"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                />

                <PasswordInput
                    autoComplete="current-password"
                    required
                />

                <Link
                    to="/forgot-password"
                    className="text-sm text-primary-dark font-medium text-right underline"
                >
                    Forgot Password?
                </Link>

                <Button type="submit">
                    Log In
                </Button>
            </form>
        </section>
    )
}