import {
    Wallet,
    ArrowRight,
    Plane,
    HeartPulse,
    GraduationCap,
    House,
    TrendingUp,
    ShieldCheck,
} from 'lucide-react'

import formatMoney from '../../utils/formatMoney'

const themes = {
    green: ['#eaffed', '#0f9523'],
    orange: ['#ffebe6', '#ff4d20'],
    purple: ['#f0e5ff', '#8735f5'],
    blue: ['#eaf6ff', '#33a7f5'],
    red: ['#ffe9e9', '#dc2626'],
    yellow: ['#fff7d6', '#ca8a04'],
    teal: ['#e0faf6', '#0d9488'],
    pink: ['#fce7f3', '#db2777'],
}

function CategoryIcon({ category }) {
    const name = category.toLowerCase()

    if (/travel|vacation/.test(name)) {
        return <Plane size={32} strokeWidth={1.5} />
    }

    if (/health/.test(name)) {
        return <HeartPulse size={32} strokeWidth={1.5} />
    }

    if (/education/.test(name)) {
        return <GraduationCap size={32} strokeWidth={1.5} />
    }

    if (/rent|house/.test(name)) {
        return <House size={32} strokeWidth={1.5} />
    }

    if (/investment/.test(name)) {
        return <TrendingUp size={32} strokeWidth={1.5} />
    }

    if (/emergency/.test(name)) {
        return <ShieldCheck size={32} strokeWidth={1.5} />
    }

    return <Wallet size={32} strokeWidth={1.5} />
}

export default function WalletCard({
    wallet,
    onView,
}) {
    const category =
        wallet.category?.name ??
        wallet.categoryName ??
        'Wallet'

    const [background, fallbackAccent] =
    themes[wallet.accentColor] ?? themes.blue

    const accent = wallet.accentHex ?? fallbackAccent

    const balance = wallet.balance ?? 0

    const target = wallet.targetAmount

    const progress = wallet.progressPercent ??
        (target > 0
            ? Math.round(balance / target * 100)
            : 0)

    const barProgress = Math.max(
        0,
        Math.min(100, progress)
    )

    return (
        <article
            style={{
                backgroundImage:
                    `linear-gradient(to bottom, ${background}, transparent)`,
            }}
            className="min-w-0 rounded-[20px] p-5 lg:p-[30px] space-y-[34px]"
        >

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex min-w-0 items-center gap-[9px]">

                    <div
                        style={{ backgroundColor: accent }}
                        className="flex size-[53px] shrink-0 items-center justify-center rounded-lg text-white"
                    >
                        <CategoryIcon category={category} />
                    </div>

                    <div className="min-w-0">

                        <h3 className="truncate font-medium">
                            {wallet.name}
                        </h3>

                        <p className="mt-1 text-xs text-[#555653]">
                            {category}
                        </p>

                    </div>

                </div>

                <p className="font-display text-[28px]">
                    {formatMoney(balance)}
                </p>

            </div>

            {target > 0 ? (

                <div>

                    <div className="flex justify-between gap-2 text-xs">

                        <span className="text-[#696969]">
                            Target: {formatMoney(target)}
                        </span>

                        <span className="font-semibold">
                            {progress}%
                        </span>

                    </div>

                    <div
                        role="progressbar"
                        aria-label={`${wallet.name} savings target`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={barProgress}
                        className="relative mt-3 h-[26px] rounded-lg bg-[#ececec]"
                    >

                        <div
                            style={{
                                width: `${barProgress}%`,
                                backgroundImage:
                                    'repeating-linear-gradient(135deg,#121212 0px,#121212 6px,#353535 6px,#353535 10px)',
                            }}
                            className="h-full rounded-lg"
                        />

                        {barProgress > 0 && (
                            <div
                                style={{
                                    left: `${barProgress}%`,
                                }}
                                className="absolute top-1/2 size-[38px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gray-700 bg-linear-to-r from-[#333] to-[#eee]"
                            />
                        )}

                    </div>

                </div>

            ) : (

                <p className="text-sm text-text-secondary">
                    No savings target configured
                </p>

            )}

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-gray-200 pt-5">

                <p className="text-xs text-[#696969]">
                    Created: {
                        wallet.createdAt
                            ? new Date(wallet.createdAt)
                                .toLocaleDateString('en-GB')
                            : '—'
                    }
                </p>

                <button
                    type="button"
                    onClick={onView}
                    className="flex items-center gap-2 text-xs font-medium"
                >
                    View wallet
                    <ArrowRight size={16} />
                </button>

            </footer>

        </article>
    )
}