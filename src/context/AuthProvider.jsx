import { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import { AuthContext } from './AuthContext'

import {
    getAccessToken,
    saveAccessToken,
    clearAccessToken,
    SESSION_EXPIRED_EVENT,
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

    // Listen for session expiration from API requests.

    useEffect(() => {
        function handleSessionExpired() {
            clearAccessToken()

            setToken(null)
            setUser(null)
            setSessionError(false)
            setIsInitializing(false)

            queryClient.clear()
        }

        window.addEventListener(
            SESSION_EXPIRED_EVENT,
            handleSessionExpired
        )

        return () => {
            window.removeEventListener(
                SESSION_EXPIRED_EVENT,
                handleSessionExpired
            )
        }
    }, [queryClient])

    // Validate the stored access token.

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
                    setSessionError(false)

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

    // Establish a new authenticated session.

    function establishSession(response) {
        const accessToken = response.accessToken

        if (!accessToken) {
            throw new Error(
                'Access token missing from response'
            )
        }

        queryClient.clear()

        saveAccessToken(accessToken)

        setUser(response.user ?? null)
        setSessionError(false)
        setIsInitializing(true)
        setToken(accessToken)
    }

    // End the current session.

    async function endSession() {
        try {
            if (getAccessToken()) {
                await logout()
            }
        } catch {
            // Clear the local session even if logout fails.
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