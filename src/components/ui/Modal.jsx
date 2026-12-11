import { useId, useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Modal({
    title,
    description,
    children,
    onClose,
    busy = false,
}) {
    const titleId = useId()
    const dialogRef = useRef(null)

    useLayoutEffect(() => {
        const dialog = dialogRef.current
        const trigger = document.activeElement

        if (!dialog.open) {
            dialog.showModal()
        }

        return () => {
            if (dialog.open) {
                dialog.close()
            }
            if (trigger instanceof HTMLElement && trigger.isConnected) {
                trigger.focus({ preventScroll: true })
            }
        }
    }, [])

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onCancel={event => {
                event.preventDefault()

                if (!busy) {
                    onClose()
                }
            }}
            className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[540px] max-h-[90dvh] overflow-y-auto rounded-[24px] border border-navigation-border bg-white p-0 text-charcoal shadow-2xl backdrop:bg-black/40"
        >
            <header className="flex items-start justify-between gap-4 border-b border-navigation-border p-6">

                <div>

                    <h2
                        id={titleId}
                        className="text-xl font-semibold"
                    >
                        {title}
                    </h2>

                    {description && (
                        <p className="mt-2 text-sm text-text-secondary">
                            {description}
                        </p>
                    )}

                </div>

                <button
                    type="button"
                    aria-label="Close dialog"
                    onClick={onClose}
                    disabled={busy}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-100 disabled:opacity-50"
                >
                    <X size={20} />
                </button>

            </header>

            <div className="p-6">
                {children}
            </div>

        </dialog>
    )
}