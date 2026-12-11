export default function StatCard({
    label,
    value,
    description,
    icon: Icon,
}) {
    return (
        <article className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 space-y-3">

            <div className="flex items-center justify-between gap-2">

                <p className="text-sm text-text-secondary">
                    {label}
                </p>

                {Icon && (
                    <div className="bg-primary-light text-primary-dark rounded-xl p-2">
                        <Icon size={20} />
                    </div>
                )}

            </div>

            <h2 className="text-xl sm:text-2xl font-semibold break-words">
                {value}
            </h2>

            {description && (
                <p className="text-xs text-text-muted">
                    {description}
                </p>
            )}

        </article>
    )
}