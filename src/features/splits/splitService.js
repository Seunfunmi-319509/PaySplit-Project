import api from '../../services/api'

export async function getSplitSummary() {
    const response = await api.get('/split-rules/summary')
    return response.data
}

export async function getSplitRules(params = {}) {
    const response = await api.get('/split-rules', { params })
    return response.data
}

export async function getSplitRule(id) {
    const response = await api.get(`/split-rules/${id}`)
    return response.data
}

export async function createSplitRule(data) {
    const response = await api.post('/split-rules', data)
    return response.data
}

export async function updateSplitRule(id, data) {
    const response = await api.patch(`/split-rules/${id}`, data)
    return response.data
}

export async function deleteSplitRule(id) {
    const response = await api.delete(`/split-rules/${id}`)
    return response.data
}

export async function getSplitRuns(params = {}) {
    const response = await api.get('/split-runs', { params })
    return response.data
}

export async function getSplitRun(id) {
    const response = await api.get(`/split-runs/${id}`)
    return response.data
}

export async function executeSplit() {
    const response = await api.post('/split-runs')
    return response.data
}