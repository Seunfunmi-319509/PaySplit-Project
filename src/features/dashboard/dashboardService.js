import api from '../../services/api'

export async function getDashboardSummary() {
    const response = await api.get('/dashboard/summary')
    return response.data
}

export async function getCashFlow() {
    const response = await api.get('/dashboard/cash-flow')
    return response.data
}

export async function getSalaryAccount() {
    const response = await api.get('/salary-account')
    return response.data
}

export async function getSetupProgress() {
    const response = await api.get('/setup/progress')
    return response.data
}

export async function getRecentTransactions() {
    const response = await api.get('/transactions', {
        params: {
            page: 1,
            limit: 5,
        },
    })

    return response.data
}

export async function getDashboardWallets() {
    const response = await api.get('/wallets')

    return response.data
}

export async function getDashboardNotifications() {
    const response = await api.get('/notifications', {
        params: {
            page: 1,
            limit: 3,
        },
    })

    return response.data
}

export async function exportTransactions() {
    const response = await api.get('/transactions/export', {
        responseType: 'blob',
    })

    const blob = new Blob([response.data], {
        type: 'text/csv',
    })

    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = url

    link.download = `paysplit-transactions-${
        new Date().toISOString().slice(0, 10)
    }.csv`

    document.body.appendChild(link)

    link.click()

    link.remove()

    URL.revokeObjectURL(url)
}