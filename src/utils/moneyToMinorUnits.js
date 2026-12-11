export default function moneyToMinorUnits(value) {
    const input = String(value).trim()

    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(input)) {
        throw new Error('Enter an amount like 1000 or 1,000.50.')
    }

    const normalized = input.replaceAll(',', '')
    const [whole, decimal = ''] = normalized.split('.')

    const amount =
        Number(whole) * 100 +
        Number(decimal.padEnd(2, '0'))

    if (!Number.isSafeInteger(amount)) {
        throw new Error('The amount is too large.')
    }

    return amount
}