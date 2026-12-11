const TOKEN_KEY = 'paysplit_access_token'

export const SESSION_EXPIRED_EVENT = 'paysplit:session-expired'

export function getAccessToken() {
    return sessionStorage.getItem(TOKEN_KEY)
}

export function saveAccessToken(token) {
    sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearAccessToken() {
    sessionStorage.removeItem(TOKEN_KEY)
}

export function expireSession() {
    clearAccessToken()

    window.dispatchEvent(
        new Event(SESSION_EXPIRED_EVENT)
    )
}