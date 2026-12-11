import axios from 'axios'

import {
    getAccessToken,
    expireSession,
} from '../utils/session'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 15000,
    headers: {
        Accept: 'application/json',
    },
})

const publicEndpoints = [
    '/auth/login',
    '/auth/signup',
    '/auth/email/verify',
    '/auth/email/resend',
    '/auth/password/set',
    '/auth/password/forgot',
    '/auth/password/verify-code',
    '/auth/password/reset',
]

function isPublicEndpoint(url = '') {
    const path = url.split('?')[0]

    return publicEndpoints.includes(path)
}

// Attach the access token to protected requests.

api.interceptors.request.use(config => {
    const token = getAccessToken()

    if (
        token &&
        !isPublicEndpoint(config.url) &&
        !config.headers.Authorization
    ) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

// Handle expired or invalid sessions.

api.interceptors.response.use(
    response => response,

    error => {
        const status = error.response?.status
        const requestUrl = error.config?.url
        const currentToken = getAccessToken()

        const requestAuthorization =
            error.config?.headers?.Authorization

        if (
            status === 401 &&
            !isPublicEndpoint(requestUrl) &&
            currentToken &&
            requestAuthorization === `Bearer ${currentToken}`
        ) {
            expireSession()
        }

        return Promise.reject(error)
    }
)

export default api