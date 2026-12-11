import api from '../../services/api'

export async function getTransactions(params = {}) {
    const response = await api.get('/transactions', {
        params,
    })

    return response.data
}

export async function getTransaction(id) {
    const response = await api.get(`/transactions/${id}`)
    return response.data
}

export async function exportTransactions(params = {}) {
    const response = await api.get('/transactions/export', {
        params,
        responseType: 'blob',
    })

    return response.data
}