import { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import { AuthContext } from './AuthContext'

import {
    getAccessToken,
    saveAccessToken,
    clearAccessToken,
} from '../utils/session'

import {
    getCurrentUser,
    logout,
} from '../features/auth/authService'

export default function AuthProvider({ children }) {
    const queryClient = useQueryClient()

    const [user, setUser] = useState(null)
    const [token, setToken] = useState(getAccessToken)
    const [isInitializing, setIsInitializing] = useState(
        Boolean(getAccessToken())
    )
    const [sessionError, setSessionError] = useState(false)

    useEffect(() => {
        if (!token) return

        let cancelled = false

        getCurrentUser()
            .then(response => {
                if (!cancelled) {
                    setUser(response.user ?? response)
                    setSessionError(false)
                }
            })
            .catch(error => {
                if (cancelled) return

                if (error.response?.status === 401) {
                    clearAccessToken()
                    setToken(null)
                    setUser(null)
                    queryClient.clear()
                } else {
                    setSessionError(true)
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsInitializing(false)
                }
            })

        return () => {
            cancelled = true
        }
    }, [token, queryClient])

    function establishSession(response) {
        const accessToken = response.accessToken

        if (!accessToken) {
            throw new Error('Access token missing from response')
        }

        queryClient.clear()
        saveAccessToken(accessToken)

        setUser(response.user ?? null)
        setSessionError(false)
        setIsInitializing(true)
        setToken(accessToken)
    }

    async function endSession() {
        try {
            await logout()
        } finally {
            clearAccessToken()
            setToken(null)
            setUser(null)
            setSessionError(false)
            setIsInitializing(false)
            queryClient.clear()
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: Boolean(token && user),
                isInitializing,
                sessionError,
                establishSession,
                endSession,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}