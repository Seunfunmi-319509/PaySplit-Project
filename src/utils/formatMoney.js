export default function formatMoney(amount, currency = 'NGN') {
    if (amount === null || amount === undefined) {
        return '—'
    }

    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount / 100)
}