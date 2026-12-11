export default function Button({
    children,
    type = 'button',
    variant = 'primary',
    isLoading = false,
    disabled = false,
    className = '',
    ...props
}) {
    const variants = {
        primary: 'bg-primary text-primary-dark hover:brightness-95',
        secondary: 'bg-primary-light text-primary-dark hover:brightness-95',
        outline: 'border border-primary-dark text-primary-dark hover:bg-primary-light',
    }

    return (
        <button
            {...props}
            type={type}
            disabled={disabled || isLoading}
            aria-busy={isLoading}
            className={`
                flex items-center justify-center gap-2
                w-full min-h-[50px] px-[18px] py-3
                rounded-control font-medium
                transition-colors
                disabled:opacity-50
                ${variants[variant]}
                ${className}
            `}
        >
            {isLoading ? (
                <>
                <span aria-hidden="true" className="h-5 w-5 rounded-full border-2 border-current border-t-transparent animate-spin"/>
                Please wait...
                </>
            ) :children }

        </button>
    )
}