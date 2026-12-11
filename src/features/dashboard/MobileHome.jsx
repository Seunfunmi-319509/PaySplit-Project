import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
    Bell,
    ChevronRight,
    Eye,
    EyeOff,
    ArrowUp,
    ContactRound,
} from 'lucide-react'

import formatMoney from '../../utils/formatMoney'
import { nextSetupStep } from '../setup.js'

// Mobile home, Figma "App Design / Homepage" (node 6699:10460).
// Every value shown comes from the dashboard summary API; nothing is simulated.

function formatToday() {
    const now = new Date()
    const weekday = now.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Africa/Lagos' })
    const date = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos' })
    return { weekday, date }
}

function SummaryCard({ title, to, children, tone = 'gradient' }) {
    return (
        <article className={`m-home-card ${tone === 'white' ? 'is-white' : ''}`}>
            <Link to={to} className="m-home-card-title">
                <h2>{title}</h2>
                <ChevronRight size={18} aria-hidden="true" />
            </Link>
            {children}
        </article>
    )
}

export default function MobileHome({ data, latestNotification, unreadCount, profileImage }) {
    const [showBalance, setShowBalance] = useState(true)
    const [activeCard, setActiveCard] = useState(0)
    const track = useRef(null)

    const { weekday, date } = formatToday()
    const account = data.salaryAccount
    const currency = account?.currency ?? 'NGN'
    const accountActive = account?.status === 'active'
    const kycCompleted = data.onboarding?.progress?.kycCompleted
    const allocation = data.splitAllocation
    const wallets = data.wallets
    const nextSplit = data.nextSplitRun
    const fundStatus = nextSplit?.fundStatus ?? 'unavailable'
    const next = nextSetupStep(data.onboarding)
    const initial = data.firstName?.[0]?.toUpperCase() ?? 'U'

    const nextDate = nextSplit?.date
        ? new Date(nextSplit.date).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos',
        })
        : '—'

    function handleScroll() {
        const el = track.current
        if (!el) return
        const card = el.firstElementChild
        const step = card ? card.getBoundingClientRect().width + 15 : el.clientWidth
        setActiveCard(Math.min(3, Math.round(el.scrollLeft / step)))
    }

    function goToCard(index) {
        const el = track.current
        const card = el?.children[index]
        if (card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' })
    }

    return (
        <section className="m-home lg:hidden" aria-labelledby="m-home-greeting">

            <div className="m-home-hero">
                <div className="m-home-top">
                    <Link to="/settings" className="m-home-user">
                        {profileImage
                            ? <img src={profileImage} alt="" className="m-home-avatar" />
                            : <span className="m-home-avatar" aria-hidden="true">{initial}</span>}
                        <span>
                            <h1 id="m-home-greeting">Hello, {data.firstName || 'there'}!</h1>
                            <span className="m-home-date"><b>{weekday},</b> {date}</span>
                            <span className="sr-only">Open profile and settings</span>
                        </span>
                    </Link>

                    <Link
                        to="/notifications"
                        className="m-home-bell"
                        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                    >
                        <Bell size={22} fill="currentColor" aria-hidden="true" />
                        {unreadCount > 0 && <span className="m-home-dot" aria-hidden="true" />}
                    </Link>
                </div>

                <Link to="/notifications" className="m-home-note">
                    <span className="m-home-note-head">
                        <span><Bell size={16} aria-hidden="true" /> Notification</span>
                        <span className="m-home-note-view">View <ChevronRight size={16} aria-hidden="true" /></span>
                    </span>
                    <span className="m-home-note-body">
                        {latestNotification ?? 'You’re all caught up. Your notifications will appear here.'}
                    </span>
                    <span className="m-home-note-dots" aria-hidden="true"><i /><i /><i /></span>
                </Link>
            </div>

            <div
                className="m-home-cards"
                ref={track}
                onScroll={handleScroll}
                role="region"
                aria-label="Account summary"
                tabIndex={0}
            >
                <article className="m-home-card is-white">
                    <h2 className="m-home-card-label">Salary Account Balance</h2>
                    <div className="m-home-balance">
                        <p>{showBalance ? formatMoney(account?.balance, currency) : '••••••'}</p>
                        <button
                            type="button"
                            onClick={() => setShowBalance(value => !value)}
                            aria-label={showBalance ? 'Hide salary balance' : 'Show salary balance'}
                        >
                            {showBalance ? <Eye size={24} strokeWidth={1.5} /> : <EyeOff size={24} strokeWidth={1.5} />}
                        </button>
                    </div>
                    <div className="m-home-card-foot">
                        <span className="font-semibold">
                            {accountActive
                                ? `${account.maskedAccountNumber ?? '—'} ${account.accountName ?? ''}`
                                : 'Account not yet issued'}
                        </span>
                        <Link to={accountActive || kycCompleted ? '/salary' : '/kyc'} className="m-home-link">
                            {accountActive || kycCompleted ? 'View Account Details' : 'Complete KYC'}
                        </Link>
                    </div>
                </article>

                <SummaryCard title="Total In Wallets" to="/wallets">
                    <p className="m-home-amount">{formatMoney(wallets?.total, currency)}</p>
                    <div className="m-home-card-foot text-sm">
                        <span>Active Wallets</span>
                        <span className="text-black">
                            {wallets?.activeCount > 0 ? `${wallets.withTargetCount ?? 0} Target Pockets` : 'No wallet created'}
                        </span>
                    </div>
                </SummaryCard>

                <SummaryCard title="Split Allocation" to="/split-rules">
                    <p className="m-home-amount">{formatMoney(allocation?.amount, currency)}</p>
                    <div className="m-home-card-foot text-sm">
                        <span>{allocation?.activeRules > 0 ? `${allocation.activeRules} Splits Running` : 'No set rule'}</span>
                        {data.income && (
                            <span className="flex items-center gap-1 text-[#0b8a17]">
                                <ArrowUp size={15} aria-hidden="true" />
                                {allocation?.percentOfSalary ?? 0}% of Salary
                            </span>
                        )}
                    </div>
                </SummaryCard>

                <SummaryCard title="Next Split Run" to="/split-rules">
                    <p className="m-home-amount">{nextDate}</p>
                    <div className="m-home-card-foot text-sm">
                        <span>Fund Status</span>
                        <span className={`m-home-badge ${fundStatus === 'available' ? 'is-ok' : ''}`}>
                            {fundStatus.replaceAll('_', ' ')}
                        </span>
                    </div>
                </SummaryCard>
            </div>

            <div className="m-home-pager" role="group" aria-label="Summary cards">
                {['Salary account balance', 'Total in wallets', 'Split allocation', 'Next split run'].map((label, index) => (
                    <button
                        key={label}
                        type="button"
                        aria-label={`Show ${label}`}
                        aria-current={activeCard === index ? 'true' : undefined}
                        onClick={() => goToCard(index)}
                    />
                ))}
            </div>

            {next && (
                <Link to={next[0]} className="m-home-onboarding">
                    <span className="m-home-onboarding-icon" aria-hidden="true"><ContactRound size={22} /></span>
                    <span className="flex-1 min-w-0">
                        <strong>Complete Onboarding</strong>
                        <span>
                            {kycCompleted
                                ? 'Finish setting up your account to automate your salary allocations.'
                                : 'Verify your account to unlock splitting and get a dedicated account number'}
                        </span>
                    </span>
                    <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-primary" />
                </Link>
            )}
        </section>
    )
}
