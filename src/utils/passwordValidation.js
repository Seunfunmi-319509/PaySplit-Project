export const passwordRules = [
    {
        label: 'At least 8 characters',
        test: value => value.length >= 8,
    },
    {
        label: 'At least one uppercase letter',
        test: value => /[A-Z]/.test(value),
    },
    {
        label: 'At least one lowercase letter',
        test: value => /[a-z]/.test(value),
    },
    {
        label: 'At least one number',
        test: value => /[0-9]/.test(value),
    },
    {
        label: 'At least one special character',
        test: value => /[^A-Za-z0-9\s]/.test(value),
    },
]

export function validatePassword(password) {
    const failedRule = passwordRules.find(
        rule => !rule.test(password)
    )

    return failedRule ? failedRule.label : true
}