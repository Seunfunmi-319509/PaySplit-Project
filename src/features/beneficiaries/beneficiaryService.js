import api from '../../services/api'

export async function getBanks() {
    const response = await api.get('/banks')
    return response.data
}

export async function resolveBankAccount(data) {
    const response = await api.post(
        '/beneficiaries/resolve',
        data
    )

    return response.data
}

export async function getBeneficiaries(params = {}) {
    const response = await api.get('/beneficiaries', {
        params,
    })

    return response.data
}

export async function createBeneficiary(data) {
    const response = await api.post('/beneficiaries', data)
    return response.data
}

export async function getBeneficiary(id) {
    const response = await api.get(`/beneficiaries/${id}`)
    return response.data
}

export async function updateBeneficiary(id, data) {
    const response = await api.patch(
        `/beneficiaries/${id}`,
        data
    )

    return response.data
}

export async function deleteBeneficiary(id) {
    const response = await api.delete(
        `/beneficiaries/${id}`
    )

    return response.data
}

export async function getBeneficiaryTransactions(
    id,
    params = {}
) {
    const response = await api.get(
        `/beneficiaries/${id}/transactions`,
        { params }
    )

    return response.data
}