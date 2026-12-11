import { Component } from 'react'
import { useLocation } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'

class RouteBoundary extends Component {
    state = { failed: false }

    static getDerivedStateFromError() {
        return { failed: true }
    }

    componentDidUpdate(previous) {
        if (this.state.failed && previous.path !== this.props.path) {
            this.setState({ failed: false })
        }
    }

    render() {
        if (!this.state.failed) return this.props.children

        return (
            <main className="mx-auto max-w-lg px-6 py-16" role="alert">
                <h1 className="text-2xl font-semibold">Unable to display this page</h1>
                <p className="my-4">
                    Check your connection and reload. If you submitted a transfer,
                    check your transaction history before trying again.
                </p>
                <button type="button" className="rounded-xl bg-slate-900 px-5 py-3 text-white"
                    onClick={() => window.location.reload()}>
                    Reload page
                </button>
            </main>
        )
    }
}

export default function App() {
    const location = useLocation()
    return <RouteBoundary path={location.pathname}><AppRoutes /></RouteBoundary>
}

