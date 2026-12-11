const labels = {
    not_started: 'Not started',
    in_progress: 'In progress',
    pending_review: 'Pending review',
    action_required: 'Action required',
    approved: 'Approved',
    rejected: 'Rejected',
    reverification_required: 'Re-verification required',
}

function normalize(value) {
    const key = String(value ?? '').trim().toLowerCase().replace(/[ -]+/g, '_')
    const aliases = {
        pending: 'pending_review',
        under_review: 'pending_review',
        in_review: 'pending_review',
        verified: 'approved',
        completed: 'approved',
        failed: 'rejected',
        re_verification_required: 'reverification_required',
    }
    return Object.hasOwn(aliases, key) ? aliases[key] : key
}

export function verificationState(data, completed) {
    const overall = normalize(data?.kycStatus)
    const steps = ['profile', 'identity', 'liveness'].map(
        key => normalize(data?.steps?.[key]?.status)
    )
    const needsAction = value => [
        'action_required', 'rejected', 'reverification_required',
    ].includes(value)
    const retryStep = steps.findIndex(needsAction)
    let status = overall
    if (!overall && completed) status = 'approved'
    else if (!overall || ['not_started', 'in_progress'].includes(overall)) {
        if (retryStep >= 0) status = steps[retryStep]
        else if (steps.includes('pending_review')) status = 'pending_review'
        else if (!overall) status = data?.steps?.profile?.completed ? 'in_progress' : 'not_started'
    }
    return {
        status,
        label: Object.hasOwn(labels, status) ? labels[status] : 'Status unavailable',
        needsAction: needsAction(status),
        retryStep: needsAction(status) && retryStep >= 0 ? retryStep : null,
    }
}
