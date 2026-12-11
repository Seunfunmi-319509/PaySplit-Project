import test from 'node:test'
import assert from 'node:assert/strict'
import { verificationState } from '../src/features/kyc/verificationState.js'

test('review aliases are consistent for overall and step statuses', () => {
    for (const status of ['in_review', 'under_review', 'pending_review', 'pending']) {
        assert.equal(verificationState({ kycStatus: status }).label, 'Pending review')
        assert.equal(verificationState({ steps: { identity: { status } } }).label, 'Pending review')
    }
})

test('current action supersedes stale completion and identifies the failed step', () => {
    for (const kycStatus of ['rejected', 'action_required', 're_verification_required']) {
        const result = verificationState({
            kycStatus, steps: { identity: { status: 'failed' } },
        }, true)
        assert.equal(result.needsAction, true)
        assert.equal(result.retryStep, 1)
    }
})

test('approval requires an overall result or completion flag', () => {
    assert.equal(verificationState({ kycStatus: 'approved' }).label, 'Approved')
    assert.equal(verificationState({}, true).label, 'Approved')
    assert.equal(verificationState({ kycStatus: 'unknown' }, true).label, 'Status unavailable')
    assert.equal(verificationState({ kycStatus: 'not_started' }).label, 'Not started')
    assert.equal(verificationState({ steps: { profile: { completed: true } } }).label, 'In progress')
})
