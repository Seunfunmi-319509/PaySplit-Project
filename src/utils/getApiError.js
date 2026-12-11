import axios from 'axios'

export default function getApiError(error) {
    if (!axios.isAxiosError(error)) {
        return 'An unexpected application error occurred. Please try again.'
    }

    if (['ECONNABORTED', 'ETIMEDOUT'].includes(error.code)) {
        return 'The request timed out. Please try again.'
    }

    if (!error.response) {
        return 'Unable to reach the server. Please check your connection.'
    }

    const { status, data } = error.response
    if (status === 429) return 'Too many requests. Please wait before trying again.'
    if (status >= 500) return 'The service is temporarily unavailable. Please check back shortly.'

    const message = data?.message ?? data?.detail
    const messages = (Array.isArray(message) ? message : [message])
        .map(item => typeof item === 'string' ? item : item?.msg)
        .filter(item => typeof item === 'string' && item.trim())

    if (messages.length) return messages.join('. ')

    return 'Something went wrong. Please try again.'
}