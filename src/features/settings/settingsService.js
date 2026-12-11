import api from '../../services/api'

export async function getProfile() {
    const response = await api.get('/users/me/profile')
    return response.data
}

export async function updateProfile(data) {
    const response = await api.patch('/users/me', data)
    return response.data
}

export async function changePassword(data) {
    const response = await api.post(
        '/auth/password/change',
        data
    )

    return response.data
}

export async function getNotificationPreferences() {
    const response = await api.get(
        '/users/me/notification-preferences'
    )

    return response.data
}

export async function updateNotificationPreferences(data) {
    const response = await api.put(
        '/users/me/notification-preferences',
        data
    )

    return response.data
}

export async function uploadProfileImage(image) {
    const formData = new FormData()

    formData.append('image', image)

    const response = await api.put(
        '/users/me/profile-image',
        formData
    )

    return response.data
}

export async function removeProfileImage() {
    const response = await api.delete(
        '/users/me/profile-image'
    )

    return response.data
}