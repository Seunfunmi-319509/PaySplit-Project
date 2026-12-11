import test from 'node:test'
import assert from 'node:assert/strict'
import parse from '../src/utils/moneyToMinorUnits.js'
import describeError from '../src/utils/getApiError.js'

test('preserves minor units and validates separator positions', () => {
    assert.equal(parse('1,234.05'), 123405)
    assert.equal(parse('0.1'), 10)
    for (const value of ['1,2', ',100', '1,,000', '1.234', '90071992547410']) {
        assert.throws(() => parse(value))
    }
})

test('handles validation objects and hides internal server details', () => {
    const message = (status, data) => describeError({ isAxiosError: true, response: { status, data } })
    assert.equal(message(422, { detail: [{ msg: 'Invalid email' }] }), 'Invalid email')
    assert.match(message(429), /wait/)
    assert.doesNotMatch(message(500, { message: 'internal trace' }), /trace/)
})
