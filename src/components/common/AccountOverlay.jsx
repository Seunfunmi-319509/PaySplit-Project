import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

import useAuth from '../../hooks/useAuth'

import closeIcon from '../../assets/figma/profile-close.svg'
import copyIcon from '../../assets/figma/profile-copy.svg'

import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/manrope/400.css'

export default function AccountOverlay({
    profile,
    summary,
    onClose,
}) {
    const dialogRef = useRef(null)
    const navigate = useNavigate()
    const { endSession } = useAuth()

    const [confirmLogout, setConfirmLogout] = useState(false)
    const [loggingOut, setLoggingOut] = useState(false)
    const [message, setMessage] = useState('')

    const salaryAccount = summary?.salaryAccount

    const accounts = salaryAccount?.accounts?.length
        ? salaryAccount.accounts
        : salaryAccount?.accountNumber
            ? [salaryAccount]
            : []

    const fullName = [
        profile?.firstName,
        profile?.lastName,
    ].filter(Boolean).join(' ') || 'Your Account'

    const imageUrl =
        profile?.profileImageUrl ?? profile?.avatarUrl

    useEffect(() => {
        const dialog = dialogRef.current

        if (dialog && !dialog.open) {
            dialog.showModal()
        }

        return () => {
            if (dialog?.open) {
                dialog.close()
            }
        }
    }, [])

    async function copyAccountNumber(number) {
        try {
            await navigator.clipboard.writeText(number)
            setMessage('Account number copied.')
        } catch {
            setMessage('Unable to copy. Please copy manually.')
        }
    }

    async function handleLogout() {
        setLoggingOut(true)

        try {
            await endSession()
        } finally {
            navigate('/login', { replace: true })
        }
    }

    function viewProfile() {
        onClose()
        navigate('/settings')
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="account-overlay-title"
            onCancel={event => {
                event.preventDefault()

                if (!loggingOut) onClose()
            }}
            className="
                fixed inset-0 m-auto
                w-[calc(100%-32px)] max-w-[400px]
                max-h-[90dvh] overflow-y-auto
                rounded-[20px] bg-white p-0
                text-black shadow-xl
                backdrop:bg-black/60
            "
        >
            {confirmLogout ? (
                <div className="p-6 space-y-5">
                    <h2
                        id="account-overlay-title"
                        className="text-xl font-semibold"
                    >
                        Log Out
                    </h2>

                    <p className="text-sm text-text-secondary">
                        Are you sure you want to log out
                        of your PaySplit account?
                    </p>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            disabled={loggingOut}
                            onClick={() => setConfirmLogout(false)}
                            className="
                                flex-1 min-h-[60px]
                                rounded-xl border border-[#d0d5dd]
                            "
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={loggingOut}
                            onClick={handleLogout}
                            className="
                                flex-1 min-h-[60px]
                                rounded-xl bg-primary
                                text-primary-dark font-medium
                            "
                        >
                            {loggingOut ? 'Signing out...' : 'Log Out'}
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <header className="
                        relative flex items-center gap-3
                        p-6 border-b border-[#e4e7ec]
                    ">
                        {imageUrl ? (
                            <img
                                src={imageUrl}
                                alt=""
                                className="
                                    size-[45px] shrink-0
                                    rounded-full object-cover
                                "
                            />
                        ) : (
                            <span className="
                                size-[45px] shrink-0 rounded-full
                                bg-primary-light text-primary-dark
                                flex items-center justify-center
                                font-semibold
                            ">
                                {fullName[0].toUpperCase()}
                            </span>
                        )}

                        <div className="min-w-0 flex-1 pr-9">
                            <h2
                                id="account-overlay-title"
                                className="
                                    font-['DM_Sans'] text-xl
                                    font-semibold break-words
                                "
                            >
                                {fullName}
                            </h2>

                            <p className="text-sm text-[#667085]">
                                {summary?.tier != null
                                    ? `Tier ${summary.tier}`
                                    : 'PaySplit Account'}
                            </p>
                        </div>

                        <button
                            type="button"
                            aria-label="Close account information"
                            onClick={onClose}
                            className="
                                absolute right-4 top-4
                                rounded-lg p-2.5
                            "
                        >
                            <img src={closeIcon} alt="" />
                        </button>
                    </header>

                    <div className="p-6 space-y-5">
                        {accounts.length === 0 ? (
                            <div className="space-y-3">
                                <p className="text-sm text-text-secondary">
                                    Your salary account is not yet available.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => {
                                        onClose()
                                        navigate('/kyc')
                                    }}
                                    className="
                                        text-sm font-medium
                                        text-primary-dark underline
                                    "
                                >
                                    View verification status
                                </button>
                            </div>
                        ) : (
                            accounts.map((account, index) => (
                                <section
                                    key={`${account.bankName}-${account.accountNumber}`}
                                    className={`space-y-3 ${
                                        index > 0
                                            ? 'border-t border-[#e4e7ec] pt-5'
                                            : ''
                                    }`}
                                >
                                    <div className="
                                        flex justify-between
                                        items-start gap-3
                                    ">
                                        <div className="min-w-0">
                                            <p className="
                                                font-['Manrope']
                                                text-sm text-[#667085]
                                            ">
                                                Account Number:
                                            </p>

                                            <p className="
                                                font-['DM_Sans']
                                                text-[28px] font-medium
                                                break-all
                                            ">
                                                {account.accountNumber}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            aria-label={`Copy ${account.bankName} account number`}
                                            onClick={() =>
                                                copyAccountNumber(
                                                    account.accountNumber
                                                )
                                            }
                                            className="
                                                min-h-11 min-w-11
                                                flex items-center
                                                justify-center
                                            "
                                        >
                                            <img src={copyIcon} alt="" />
                                        </button>
                                    </div>

                                    <div>
                                        <p className="
                                            font-['Manrope']
                                            text-sm text-[#667085]
                                        ">
                                            Account Name:
                                        </p>

                                        <p className="
                                            font-['DM_Sans']
                                            font-medium break-words
                                        ">
                                            {account.accountName
                                                ?? salaryAccount.accountName
                                                ?? fullName}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="
                                            font-['Manrope']
                                            text-sm text-[#667085]
                                        ">
                                            Bank Name:
                                        </p>

                                        <p className="
                                            font-['DM_Sans']
                                            font-medium break-words
                                        ">
                                            {account.bankName}
                                        </p>
                                    </div>
                                </section>
                            ))
                        )}

                        {message && (
                            <p
                                role="status"
                                className="text-sm text-text-secondary"
                            >
                                {message}
                            </p>
                        )}
                    </div>

                    <footer className="
                        flex gap-3 p-6
                        border-t border-[#e4e7ec]
                    ">
                        <button
                            type="button"
                            onClick={() => setConfirmLogout(true)}
                            className="
                                flex-1 min-h-[60px]
                                rounded-xl border border-[#d0d5dd]
                                text-[#344054]
                            "
                        >
                            Log Out
                        </button>

                        <button
                            type="button"
                            onClick={viewProfile}
                            className="
                                flex-1 min-h-[60px]
                                rounded-xl bg-primary
                                text-primary-dark font-medium
                            "
                        >
                            View Profile
                        </button>
                    </footer>
                </>
            )}
        </dialog>
    )
}