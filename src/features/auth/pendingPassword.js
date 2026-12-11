// The PRD (FR-01) collects password and confirm password on the
// registration form, but the API only accepts a password after the email
// code is verified (POST /auth/password/set with the setup token).
// The password is held here in memory only — never in storage, URL or
// router state — and is discarded as soon as it is used or the page reloads.
// After a reload the user simply sets it on the Create Password step.

let pending = null

export function holdPassword(email, password, confirmPassword) {
    pending = { email: email.toLowerCase(), password, confirmPassword }
}

export function takePassword(email) {
    if (!pending || !email || pending.email !== email.toLowerCase()) return null
    const value = pending
    pending = null
    return value
}

export function clearPassword() {
    pending = null
}
