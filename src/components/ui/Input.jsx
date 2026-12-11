import { useId } from 'react'

export default function Input({
    label,
    error,
    type = 'text',
    id,
    className = '',
    ...props
}) {
    const generatedId = useId()
    const inputId = id || generatedId

    return (
        <div className="flex flex-col gap-2 w-full">
            {label && (
                <label
                    htmlFor={inputId}
                    className="text-sm font-medium text-text-label"
                >
                    {label}
                </label>
            )}

            <input
                {...props}
                id={inputId}
                type={type}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${inputId}-error` : undefined}
                className={`
                    w-full min-h-[50px] px-[14px] py-[10px]
                    bg-white border rounded-control
                    text-base placeholder:text-text-muted
                    ${error ? 'border-red-600' : 'border-field-border hover:border-[#d0d5dd]'} focus:border-primary
                    ${className}
                `}
            />

            {error && (
                <p
                    id={`${inputId}-error`}
                    className="text-sm text-red-600"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </div>
    )
}