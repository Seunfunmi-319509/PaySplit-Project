import api from '../../services/api'

export async function getSalaryAccount() {
    const response = await api.get('/salary-account')
    return response.data
}

export async function getIncome() {
    const response = await api.get('/setup/income')
    return response.data
}

export async function updateIncome(data) {
    const response = await api.put('/setup/income', data)
    return response.data
}

export async function submitSalaryAccountIdentity(data) {
    const response = await api.post(
        '/salary-account/identity',
        data
    )

    return response.data
}