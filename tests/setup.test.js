import test from 'node:test'
import assert from 'node:assert/strict'
import { salaryIncome, canUseFunds, nextSetupStep, runBreakdown } from '../src/features/setup.js'
import { calculateAllocation } from '../src/features/splits/splitUtils.js'

test('setup follows server checklist and stops when complete', () => {
    const progress = { kycCompleted: true }
    const setupChecklist = {}
    const next = () => nextSetupStep({ progress, setupChecklist })?.[0]
    assert.equal(next(), '/salary')
    setupChecklist.salaryDateSet = true
    assert.equal(next(), '/wallets')
    setupChecklist.hasWallet = true
    assert.equal(next(), '/beneficiaries')
    setupChecklist.hasBeneficiary = true
    assert.equal(next(), '/split-rules')
    progress.setupCompleted = true
    assert.equal(next(), undefined)
})

test('financial actions require approval and an active account', () => {
    const onboarding = { kycStatus: 'approved', progress: { kycCompleted: true } }
    const salaryAccount = { status: 'active' }
    const allowed = () => canUseFunds({ onboarding, salaryAccount })
    assert.equal(allowed(), true)
    onboarding.kycStatus = 'rejected'
    assert.equal(allowed(), false)
    onboarding.kycStatus = 'approved'
    salaryAccount.status = 'pending'
    assert.equal(allowed(), false)
    assert.equal(canUseFunds(), false)
})

test('read direct and wrapped income, without inventing a baseline', () => {
    const income = { monthlyAmount: 0 }
    assert.equal(salaryIncome({ income }), income)
    assert.equal(salaryIncome(income), income)
    assert.equal(salaryIncome(null), null)
})

test('split details keep related transactions and skipped rules', () => {
    const response = { splitRun: {}, transactions: [{}], skippedRules: [{}] }
    const result = runBreakdown({ data: response })
    assert.equal(result.transactions, response.transactions)
    assert.equal(result.skipped, response.skippedRules)
    assert.deepEqual(runBreakdown(null).allocations, [])
})

test('percentages use the full baseline and exclude paused rules', () => {
    const rules = [
        { method: 'fixed', value: 50, status: 'active' },
        { method: 'percentage', value: 51, status: 'active' },
        { method: 'percentage', value: 25, status: 'paused' },
    ]
    assert.equal(calculateAllocation(rules, 100).remaining, -1)
    assert.equal(calculateAllocation(rules, null).allocated, null)
})
