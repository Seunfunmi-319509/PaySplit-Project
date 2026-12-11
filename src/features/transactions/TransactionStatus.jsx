const statusStyles = {
    success: 'bg-[#eaf3ed] text-[#237a38]',
    successful: 'bg-[#eaf3ed] text-[#237a38]',
    pending: 'bg-amber-50 text-amber-800',
    processing: 'bg-blue-50 text-blue-800',
    failed: 'bg-red-50 text-red-700',
    reversed: 'bg-gray-100 text-gray-700',
    retrying: 'bg-amber-50 text-amber-800',
}

export default function TransactionStatus({ status }) {
    const normalized = String(
        status ?? 'unknown'
    ).toLowerCase()

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                statusStyles[normalized] ??
                'bg-gray-100 text-gray-700'
            }`}
        >
            {normalized.replaceAll('_', ' ')}
        </span>
    )
}