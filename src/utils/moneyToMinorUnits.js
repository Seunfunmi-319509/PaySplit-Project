export default function moneyToMinorUnits(value) {
    const normalized = String(value)
        .trim()
        .replaceAll(',', '')

    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
        throw new Error('Enter a valid monetary amount.')
    }

    const [whole, decimal = ''] = normalized.split('.')

    const amount =
        Number(whole) * 100 +
        Number(decimal.padEnd(2, '0'))

    if (!Number.isSafeInteger(amount)) {
        throw new Error('The amount is too large.')
    }

    return amount
}