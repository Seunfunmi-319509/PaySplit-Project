import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function SignupPage() {
    return (
        <section className="flex flex-col gap-8">
            <p className="text-sm text-right text-primary-dark">
                Already have an account?{' '}
                <Link
                    to="/login"
                    className="font-medium underline"
                >
                    Log In
                </Link>
            </p>

            <header className="text-center space-y-1">
                <h1 className="text-xl font-semibold">
                    Create your account
                </h1>

                <p className="text-sm text-text-secondary">
                    Get started with PaySplit
                </p>
            </header>

            <form
                className="flex flex-col gap-4"
                onSubmit={event => event.preventDefault()}
            >
                <Input
                    label="First Name"
                    placeholder="Enter your first name"
                    autoComplete="given-name"
                    required
                />

                <Input
                    label="Last Name"
                    placeholder="Enter your last name"
                    autoComplete="family-name"
                    required
                />

                <Input
                    label="Email"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                />

                <Button type="submit">
                    Continue
                </Button>
            </form>
        </section>
    )
}