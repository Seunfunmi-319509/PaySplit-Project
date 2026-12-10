import axios from 'axios'

export default function getApiError(error) {
    if (!axios.isAxiosError(error)) {
        return 'An unexpected application error occurred. Please try again.'
    }

    if (error.code === 'ECONNABORTED') {
        return 'The request timed out. Please try again.'
    }

    if (!error.response) {
        return 'Unable to reach the server. Please check your connection.'
    }

    const message = error.response.data?.message

    if (Array.isArray(message)) {
        return message.join('. ')
    }

    if (typeof message === 'string') {
        return message
    }

    return 'Something went wrong. Please try again.'
}