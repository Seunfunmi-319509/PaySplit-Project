export function salaryIncome(response) {
    const data = response?.data ?? response
    return data?.income ?? (data?.monthlyAmount != null ? data : null)
}

export function canUseFunds(dashboard) {
    const onboarding = dashboard?.onboarding
    const verified = onboarding?.kycStatus == null
        ? onboarding?.progress?.kycCompleted === true
        : onboarding.kycStatus === 'approved' && onboarding?.progress?.kycCompleted !== false
    return verified && dashboard?.salaryAccount?.status === 'active'
}

export function nextSetupStep(onboarding) {
    const checklist = onboarding?.setupChecklist
    if (!onboarding?.progress?.kycCompleted) return ['/kyc', 'Complete KYC']
    if (onboarding.progress.setupCompleted || checklist?.completed) return null
    if (!checklist) return ['/setup', 'Review setup']
    if (!checklist.salaryDateSet) return ['/salary', 'Set up salary']
    if (!checklist.hasWallet) return ['/wallets', 'Create a wallet']
    if (!checklist.hasBeneficiary) return ['/beneficiaries', 'Add a beneficiary']
    if (!checklist.hasSplitRule) return ['/split-rules', 'Create a split rule']
    return ['/setup', 'Review setup']
}

export function runBreakdown(response) {
    const data = response?.data ?? response
    const detail = data?.splitRun ?? data?.run ?? data
    const list = (...values) => values.find(Array.isArray) ?? []
    const transactions = list(detail?.transactions, data?.transactions, response?.transactions)
    const skipped = list(detail?.skippedRules, data?.skippedRules, response?.skippedRules)
    const allocations = list(detail?.allocations, detail?.items, detail?.results, data?.allocations)
    return { detail, transactions, skipped, allocations }
}
