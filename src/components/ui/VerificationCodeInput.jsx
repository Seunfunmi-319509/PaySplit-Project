import { useRef } from 'react'

export default function VerificationCodeInput({
    value = '',
    onChange,
    disabled = false,
    error,
}) {
    const inputRefs = useRef([])

    const digits = Array.from(
        { length: 6 },
        (_, index) => value[index] ?? ''
    )

    function updateCode(index, text) {
        const clean = text.replace(/\D/g, '')

        if (!clean) {
            onChange(value.slice(0, index))
            return
        }

        const nextValue = (
            value.slice(0, index) +
            clean +
            value.slice(index + clean.length)
        ).slice(0, 6)

        onChange(nextValue)

        const nextIndex = Math.min(
            index + clean.length,
            5
        )

        inputRefs.current[nextIndex]?.focus()
    }

    function handleKeyDown(event, index) {
        if (
            event.key === 'Backspace' &&
            !digits[index] &&
            index > 0
        ) {
            event.preventDefault()

            onChange(value.slice(0, index - 1))

            inputRefs.current[index - 1]?.focus()
        }

        if (event.key === 'ArrowLeft' && index > 0) {
            event.preventDefault()
            inputRefs.current[index - 1]?.focus()
        }

        if (event.key === 'ArrowRight' && index < 5) {
            event.preventDefault()
            inputRefs.current[index + 1]?.focus()
        }
    }

    function handlePaste(event, index) {
        event.preventDefault()

        const pastedCode = event.clipboardData
            .getData('text')
            .replace(/\D/g, '')
            .slice(0, 6)

        if (pastedCode.length === 6) {
            onChange(pastedCode)
            inputRefs.current[5]?.focus()
        } else {
            updateCode(index, pastedCode)
        }
    }

    return (
        <div className="space-y-2">
            <div
                role="group"
                aria-label="Six-digit verification code"
                className="auth-code-grid"
            >
                {digits.map((digit, index) => (
                    <input
                        key={index}
                        ref={element => {
                            inputRefs.current[index] = element
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={
                            index === 0
                                ? 'one-time-code'
                                : 'off'
                        }
                        aria-label={`Verification digit ${index + 1}`}
                        aria-invalid={Boolean(error)}
                        value={digit}
                        disabled={
                            disabled || index > value.length
                        }
                        onFocus={event =>
                            event.target.select()
                        }
                        onChange={event =>
                            updateCode(index, event.target.value)
                        }
                        onKeyDown={event =>
                            handleKeyDown(event, index)
                        }
                        onPaste={event =>
                            handlePaste(event, index)
                        }
                    />
                ))}
            </div>

            {error && (
                <p
                    role="alert"
                    className="text-sm text-red-700 text-center"
                >
                    {error}
                </p>
            )}
        </div>
    )
}