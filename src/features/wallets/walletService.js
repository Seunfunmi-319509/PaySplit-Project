import api from '../../services/api'

export async function getWallets() {
    const response = await api.get('/wallets')
    return response.data
}

export async function getCategories() {
    const response = await api.get('/categories')
    return response.data
}

export async function getAccentColors() {
    const response = await api.get('/wallets/accent-colors')
    return response.data
}

export async function createWallet(data) {
    const response = await api.post('/wallets', data)
    return response.data
}

export async function getWallet(id) {
    const response = await api.get(`/wallets/${id}`)
    return response.data
}

export async function updateWallet(id, data) {
    const response = await api.patch(`/wallets/${id}`, data)
    return response.data
}

export async function deleteWallet(id) {
    const response = await api.delete(`/wallets/${id}`)
    return response.data
}

export async function getWalletActivity(params = {}) {
    const response = await api.get('/wallets/activity', {
        params,
    })

    return response.data
}

export async function getWalletTransactions(id, params = {}) {
    const response = await api.get(
        `/wallets/${id}/transactions`,
        { params }
    )

    return response.data
}

export async function moveWalletFunds(id, amount) {
    const response = await api.post(
        `/wallets/${id}/move`,
        { amount }
    )

    return response.data
}