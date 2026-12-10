import api from '../../services/api'

export async function signup(userData) {
    const response = await api.post('/auth/signup', userData)
    return response.data
}

export async function verifyEmail(verificationData) {
    const response = await api.post(
        '/auth/email/verify',
        verificationData
    )
    return response.data
}

export async function resendVerificationCode(email) {
    const response = await api.post('/auth/email/resend', {
        email,
    })
    return response.data
}

export async function setPassword(passwordData, setupToken) {
    const response = await api.post(
        '/auth/password/set',
        passwordData,
        {
            headers: {
                Authorization: `Bearer ${setupToken}`,
            },
        }
    )

    return response.data
}

export async function login(credentials) {
    const response = await api.post('/auth/login', credentials)
    return response.data
}