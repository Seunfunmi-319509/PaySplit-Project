import { Link } from 'react-router-dom'
import {
    Bell,
    ChevronRight,
    Upload,
    Plus,
} from 'lucide-react'

export default function DashboardWelcome({
    firstName,
    notification,
    unreadCount = 0,
    onExport,
    isExporting,
}) {
    const now = new Date()

    const hour = Number(
        new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            hourCycle: 'h23',
            timeZone: 'Africa/Lagos',
        }).format(now)
    )

    const greeting =
        hour < 12
            ? 'Good Morning'
            : hour < 17
                ? 'Good Afternoon'
                : 'Good Evening'

    const weekday = now.toLocaleDateString('en-NG', {
        weekday: 'long',
        timeZone: 'Africa/Lagos',
    })

    const date = now.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'Africa/Lagos',
    })

    return (
        <section
            className="hidden lg:block relative h-[341px] overflow-hidden text-white"
            style={{
                background:
                    'radial-gradient(ellipse at 35% 110%, #15384b 0%, transparent 65%), linear-gradient(110deg, #030303, #171918)',
            }}
        >
            {/* Notification cards */}
            <div className="absolute top-[98px] left-1/2 -translate-x-1/2 w-[24%] max-w-[329px]">

                <div className="absolute inset-0 translate-x-20 translate-y-20 rounded-[24px] bg-[#15384b]/30 rotate-3" />

                <div className="absolute inset-0 translate-x-10 translate-y-10 rounded-[24px] bg-[#15384b]/60 rotate-2" />

                <article className="relative h-[285px] rounded-[24px] bg-linear-to-br from-[#03090d] via-[#0c2635] to-black p-5">

                    <div className="flex items-center justify-between">

                        <div className="flex items-center gap-2 text-sm">
                            <Bell size={16} />
                            Notification
                        </div>

                        <Link
                            to="/notifications"
                            className="flex items-center gap-2 text-sm text-primary"
                        >
                            View

                            {unreadCount > 0 && (
                                <span>({unreadCount})</span>
                            )}

                            <ChevronRight size={16} />
                        </Link>

                    </div>

                    <p className="mt-10 text-base leading-relaxed line-clamp-3">
                        {notification ||
                            'You’re all caught up. Your notifications will appear here.'}
                    </p>

                </article>

            </div>

            {/* Greeting and actions */}
            <div className="desktop-greeting absolute inset-x-9 bottom-5 flex items-end justify-between gap-5">

                <div className="max-w-[35%]">

                    <h1 className="font-display text-[clamp(25px,2.6vw,38px)] leading-tight wrap-break-word">
                        {greeting}, {firstName || 'there'}!
                    </h1>

                    <p className="mt-3 text-base text-gray-300">
                        <span className="font-medium text-white">
                            {weekday},
                        </span>
                        {' '}{date}
                    </p>

                </div>

                <div className="flex items-center gap-3 shrink-0">

                    <button
                        type="button"
                        onClick={onExport}
                        disabled={isExporting}
                        className="flex items-center justify-center gap-2 h-[60px] px-5 rounded-xl border border-white/40 bg-black/10 text-sm disabled:opacity-50"
                    >
                        {isExporting ? 'Exporting...' : 'Export'}
                        <Upload size={16} />
                    </button>

                    <Link
                        to="/wallets"
                        className="flex items-center justify-center gap-2 h-[60px] px-5 rounded-xl bg-primary text-primary-dark text-sm font-medium"
                    >
                        <Plus size={18} />
                        Create Wallet
                    </Link>

                </div>

            </div>

        </section>
    )
}