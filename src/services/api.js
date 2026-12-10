import axios from 'axios'
import { getAccessToken } from '../utils/session'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 15000,
    headers: {
        Accept: 'application/json',
    },
})

api.interceptors.request.use(config => {
    const token = getAccessToken()

    if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

export default api