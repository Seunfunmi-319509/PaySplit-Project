import { useState, useId } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import Input from './Input'

export default function PasswordInput({
    label = 'Password',
    id,
    ...props
}) {
    const [showPassword, setShowPassword] = useState(false)
    const generatedId = useId()
    const inputId = id || generatedId

    return (
        <div className="relative w-full">
            <Input
                {...props}
                id={inputId}
                label={label}
                type={showPassword ? 'text' : 'password'}
                className="pr-12"
            />

            <button
                type="button"
                onClick={() => setShowPassword(previous => !previous)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-controls={inputId}
                className="
                    absolute right-2 top-7
                    w-10 h-[50px]
                    flex items-center justify-center
                    text-text-muted
                "
            >
                {showPassword ? (
                    <EyeOff size={24} aria-hidden="true" />
                ) : (
                    <Eye size={24} aria-hidden="true" />
                )}
            </button>
        </div>
    )
}