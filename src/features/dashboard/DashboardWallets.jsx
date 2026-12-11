import { Link } from 'react-router-dom'
import { Wallet, ChevronRight } from 'lucide-react'

import formatMoney from '../../utils/formatMoney'

const walletColors = {
    green: 'bg-[#e8f5e9]',
    orange: 'bg-[#fff0df]',
    purple: 'bg-[#eee7fc]',
    blue: 'bg-[#eaf6ff]',
    red: 'bg-[#fce8e8]',
    yellow: 'bg-[#fff8d9]',
    teal: 'bg-[#e0f5f3]',
    pink: 'bg-[#fce7f3]',
}

export default function DashboardWallets({ query }) {
    const wallets = Array.isArray(query.data)
        ? query.data
        : []

    return (
        <section className="min-w-0 rounded-[24px] border border-navigation-border bg-[#f7f7f7] p-5 text-charcoal">

            <div className="flex items-center justify-between">

                <h2 className="text-base font-medium">
                    Wallets
                </h2>

                <Link
                    to="/wallets"
                    aria-label="View all wallets"
                >
                    <ChevronRight size={22} />
                </Link>

            </div>

            {query.isPending ? (

                <div
                    role="status"
                    className="mt-5 space-y-3 animate-pulse"
                >
                    <span className="sr-only">
                        Loading wallets
                    </span>

                    <div className="h-16 bg-gray-200 rounded-2xl" />
                    <div className="h-16 bg-gray-200 rounded-2xl" />

                </div>

            ) : query.isError ? (

                <div className="py-10 text-center">

                    <p className="text-sm text-red-700">
                        Unable to load wallets.
                    </p>

                    <button
                        type="button"
                        onClick={() => query.refetch()}
                        className="mt-3 text-sm text-[#0876b9] underline"
                    >
                        Try again
                    </button>

                </div>

            ) : wallets.length === 0 ? (

                <div className="min-h-[190px] flex flex-col items-center justify-center text-center py-6">

                    <h3 className="text-lg font-medium">
                        No wallet yet
                    </h3>

                    <p className="mt-2 text-sm max-w-[250px]">
                        You have no wallet to display yet.
                        Create a wallet.
                    </p>

                    <Link
                        to="/wallets"
                        className="mt-3 flex items-center justify-center min-h-9 px-4 rounded-lg bg-primary text-primary-dark text-sm font-medium"
                    >
                        Create Wallet
                    </Link>

                </div>

            ) : (

                <div className="mt-5 space-y-2">

                    {wallets.slice(0, 4).map(wallet => (

                        <Link
                            key={wallet.id}
                            to="/wallets"
                            className={`flex items-center justify-between gap-3 rounded-[20px] p-4 ${
                                walletColors[wallet.accentColor]
                                ?? walletColors.blue
                            }`}
                        >

                            <div className="flex items-center gap-3 min-w-0">

                                <div className="size-10 shrink-0 flex items-center justify-center rounded-lg bg-white/70">
                                    <Wallet size={22} />
                                </div>

                                <div className="min-w-0">

                                    <p className="text-sm font-medium truncate">
                                        {wallet.name}
                                    </p>

                                    {wallet.category?.name && (
                                        <p className="text-xs text-dashboard-muted">
                                            {wallet.category.name}
                                        </p>
                                    )}

                                </div>

                            </div>

                            <p className="text-sm font-medium whitespace-nowrap">
                                {formatMoney(wallet.balance)}
                            </p>

                        </Link>

                    ))}

                </div>

            )}

        </section>
    )
}