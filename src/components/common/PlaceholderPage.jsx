import { Link } from 'react-router-dom'
import { Construction } from 'lucide-react'

export default function PlaceholderPage({ title }) {
    return (
        <section className="bg-white border border-gray-200 rounded-2xl p-8 text-center space-y-4">

            <Construction
                size={40}
                className="mx-auto text-primary-dark"
            />

            <h1 className="text-xl font-semibold">
                {title}
            </h1>

            <p className="text-sm text-text-secondary">
                This feature is currently being implemented.
            </p>

            <Link
                to="/dashboard"
                className="inline-block text-primary-dark underline text-sm font-medium"
            >
                Back to Dashboard
            </Link>

        </section>
    )
}