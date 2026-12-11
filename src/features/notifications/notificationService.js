import api from '../../services/api'

export async function getNotifications(params = {}) {
    const response = await api.get('/notifications', {
        params,
    })

    return response.data
}

export async function markNotificationRead(id) {
    const response = await api.post(
        `/notifications/${id}/read`
    )

    return response.data
}

export async function markAllNotificationsRead() {
    const response = await api.post(
        '/notifications/read-all'
    )

    return response.data
}