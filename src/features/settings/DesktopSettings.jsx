import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Copy, ChevronRight, ShieldCheck, LogOut } from 'lucide-react'

import ProfileSettings from './ProfileSettings'
import SecuritySettings from './SecuritySettings'
import NotificationPreferences from './NotificationPreferences'
import IncomeSetup from '../salary/IncomeSetup'
import { getIncome, getSalaryAccount } from '../salary/salaryService'
import { getWallets } from '../wallets/walletService'
import { salaryIncome } from '../setup.js'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import formatMoney from '../../utils/formatMoney'

// Desktop Profile & Setting — Figma web 6187:45479: summary column on the
// left, editable sections on the right. Every value comes from the API.

export default function DesktopSettings({ profileData, profile, kycStatus, onLogout }) {
    const [message, setMessage] = useState('')
    const [changingPassword, setChangingPassword] = useState(false)
    const [supportNote, setSupportNote] = useState(false)

    const accountQuery = useQuery({ queryKey: ['salary-account'], queryFn: getSalaryAccount })
    const walletsQuery = useQuery({ queryKey: ['wallets'], queryFn: getWallets })
    const incomeQuery = useQuery({ queryKey: ['income'], queryFn: getIncome })

    const account = accountQuery.data?.salaryAccount ?? accountQuery.data
    const wallets = (Array.isArray(walletsQuery.data) ? walletsQuery.data : walletsQuery.data?.data ?? []).slice(0, 3)
    const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Your account'
    const avatar = profile?.profileImageUrl ?? profile?.avatarUrl
    const accountId = profileData?.accountId ?? profile?.accountId
    const memberSince = profileData?.memberSince ?? profile?.createdAt
    const tier = profileData?.tier ?? profile?.tier

    async function copy(value, label) {
        try {
            await navigator.clipboard.writeText(value)
            setMessage(`${label} copied.`)
        } catch {
            setMessage(`Unable to copy ${label.toLowerCase()}. Please copy it manually.`)
        }
    }

    return (
        <div className="ds-grid">
            <span role="status" className="sr-only">{message}</span>

            <aside className="ds-side">
                <section className="ds-profile" aria-label="Profile summary">
                    <div className="flex items-center gap-4">
                        {avatar
                            ? <img src={avatar} alt="" className="ds-avatar" />
                            : <span className="ds-avatar" aria-hidden="true">{fullName[0]?.toUpperCase()}</span>}
                        <div className="min-w-0">
                            <p className="ds-name">{fullName}</p>
                            {tier && <p className="text-sm text-[#555653] capitalize">{String(tier).replaceAll('_', ' ')}</p>}
                        </div>
                    </div>
                    <dl className="ds-facts">
                        {accountId && (
                            <div>
                                <dt>Account ID:</dt>
                                <dd>
                                    {accountId}
                                    <button type="button" onClick={() => copy(accountId, 'Account ID')} aria-label="Copy account ID">
                                        <Copy size={16} aria-hidden="true" />
                                    </button>
                                </dd>
                            </div>
                        )}
                        {memberSince && (
                            <div>
                                <dt>Member since:</dt>
                                <dd>{new Date(memberSince).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' })}</dd>
                            </div>
                        )}
                        <div>
                            <dt>Verification:</dt>
                            <dd>
                                <Link to="/kyc" className="inline-flex items-center gap-1 capitalize text-[#0876b9]">
                                    <ShieldCheck size={14} aria-hidden="true" />
                                    {kycStatus ? String(kycStatus).replaceAll('_', ' ') : 'View status'}
                                </Link>
                            </dd>
                        </div>
                    </dl>
                </section>

                <section className="ds-card" aria-labelledby="ds-account-title">
                    <h2 id="ds-account-title">Account Details</h2>
                    <div className="ds-inner">
                        {accountQuery.isPending ? (
                            <p role="status" className="text-sm">Loading account…</p>
                        ) : account?.accountNumber ? (
                            <dl className="ds-account">
                                <div>
                                    <dt>Account Number:</dt>
                                    <dd className="flex items-center justify-between gap-3">
                                        <span className="ds-number">{account.accountNumber}</span>
                                        <button type="button" onClick={() => copy(account.accountNumber, 'Account number')} aria-label="Copy account number">
                                            <Copy size={18} aria-hidden="true" />
                                        </button>
                                    </dd>
                                </div>
                                <div><dt>Account Name:</dt><dd>{account.accountName ?? '—'}</dd></div>
                                <div><dt>Bank Name:</dt><dd>{account.bankName ?? '—'}</dd></div>
                            </dl>
                        ) : (
                            <p className="text-sm text-text-secondary">
                                Your salary account is issued after identity verification.{' '}
                                <Link to="/kyc" className="font-medium text-[#0876b9] underline">Complete KYC</Link>
                            </p>
                        )}
                    </div>

                    <h2 className="mt-5">Wallets</h2>
                    <ul className="ds-wallets">
                        {wallets.length === 0 ? (
                            <li className="p-3 text-sm text-text-secondary">
                                No wallets yet. <Link to="/wallets" className="font-medium text-[#0876b9] underline">Create one</Link>
                            </li>
                        ) : wallets.map(wallet => (
                            <li key={wallet.id}>
                                <Link to="/wallets" className={`ds-wallet accent-${wallet.accentColor ?? 'blue'}`}>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-medium">{wallet.name}</span>
                                        <span className="block text-xs text-[#555653]">{wallet.category?.name ?? wallet.categoryName ?? ''}</span>
                                    </span>
                                    <span className="font-semibold">{formatMoney(wallet.balance)}</span>
                                    <ChevronRight size={18} aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Figma "Here to help" card. No support channel exists in the API yet. */}
                <section className="ds-card" aria-labelledby="ds-help-title">
                    <h2 id="ds-help-title">Here to help</h2>
                    <div className="ds-inner space-y-3">
                        <p className="text-sm text-[#555653]">Questions about your account? Our support team will be available here.</p>
                        <button
                            type="button"
                            aria-disabled="true"
                            aria-describedby="ds-help-note"
                            onClick={() => setSupportNote(true)}
                            className="inline-flex items-center gap-1 text-sm font-medium text-[#0876b9]"
                        >
                            Contact support <span aria-hidden="true">→</span>
                            <span className="settings-m-soon">Soon</span>
                        </button>
                        <p id="ds-help-note" role="status" className={supportNote ? 'rounded-xl bg-amber-50 p-3 text-sm text-amber-950' : 'sr-only'}>
                            {supportNote
                                ? 'In-app support isn’t available yet. The PaySplit API doesn’t provide a support channel in this version.'
                                : 'Not available yet.'}
                        </p>
                    </div>
                </section>
            </aside>

            <div className="ds-main">
                <section className="ds-section" aria-labelledby="ds-personal-title">
                    <h2 id="ds-personal-title">Personal details</h2>
                    <div className="ds-inner"><ProfileSettings profile={profile} kycStatus={kycStatus} /></div>
                </section>

                <section className="ds-section" aria-labelledby="ds-income-title">
                    <h2 id="ds-income-title">Salary Income Source</h2>
                    <div className="ds-inner space-y-4">
                        {incomeQuery.isPending ? (
                            <p role="status" className="text-sm">Loading salary details…</p>
                        ) : (
                            <>
                                <IncomeSetup
                                    embedded
                                    formId="settings-income-form"
                                    income={salaryIncome(incomeQuery.data)}
                                    onSaved={() => setMessage('Salary information saved.')}
                                />
                                <div className="flex justify-end">
                                    <Button type="submit" form="settings-income-form" className="!w-auto">Save salary</Button>
                                </div>
                            </>
                        )}
                    </div>
                </section>

                <section className="ds-section" aria-labelledby="ds-notify-title">
                    <h2 id="ds-notify-title">Notifications</h2>
                    <div className="ds-inner"><NotificationPreferences /></div>
                </section>

                <section className="ds-section" aria-labelledby="ds-security-title">
                    <h2 id="ds-security-title">Security</h2>
                    <div className="ds-inner flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="font-medium">Password</p>
                            <p className="text-sm text-text-secondary">Change the password you use to sign in.</p>
                        </div>
                        <button type="button" className="ds-outline" onClick={() => setChangingPassword(true)}>Change password</button>
                    </div>
                    <div className="ds-inner mt-3 flex flex-wrap items-center justify-between gap-4">
                        <p className="font-medium">Sign out of PaySplit</p>
                        <button type="button" className="ds-outline is-danger" onClick={onLogout}>
                            <LogOut size={16} aria-hidden="true" /> Log Out
                        </button>
                    </div>
                </section>
            </div>

            {changingPassword && (
                <Modal title="Change Password" onClose={() => setChangingPassword(false)}>
                    <SecuritySettings />
                </Modal>
            )}
        </div>
    )
}
