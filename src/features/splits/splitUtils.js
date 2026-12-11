export function extractList(response) {
    if (Array.isArray(response)) {
        return response
    }

    return response?.data ?? []
}

export function getRuleDestinationId(rule) {
    return rule.destinationType === 'wallet'
        ? rule.walletId ?? rule.wallet?.id
        : rule.beneficiaryId ?? rule.beneficiary?.id
}

export function getRuleDestinationName(rule) {
    return (
        rule.destinationName ??
        rule.wallet?.name ??
        rule.beneficiary?.accountName ??
        rule.destination?.name ??
        rule.destination?.accountName ??
        'Destination'
    )
}

export function calculateRuleAmount(rule, salary) {
    if (rule.method === 'fixed') {
        return Number(rule.value)
    }

    if (rule.method === 'percentage') {
        if (salary == null) {
            return null
        }

        const basisPoints = Math.round(
            Number(rule.value) * 100
        )

        return Math.round(
            salary * basisPoints / 10000
        )
    }

    return 0
}

export function calculateAllocation(rules, salary) {
    const activeRules = rules.filter(
        rule => rule.status === 'active'
    )

    const fixedTotal = activeRules
        .filter(rule => rule.method === 'fixed')
        .reduce(
            (total, rule) => total + Number(rule.value),
            0
        )

    const percentageTotal = activeRules
        .filter(rule => rule.method === 'percentage')
        .reduce(
            (total, rule) =>
                total + Math.round(Number(rule.value) * 100),
            0
        ) / 100

    const allocated = salary == null
        ? null
        : activeRules.reduce(
            (total, rule) =>
                total + calculateRuleAmount(rule, salary),
            0
        )

    return {
        fixedTotal,
        percentageTotal,
        allocated,
        remaining: salary == null
            ? null
            : salary - allocated,

        allocatedPercent: salary > 0
            ? allocated / salary * 100
            : null,
    }
}