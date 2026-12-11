import test from 'node:test'
import assert from 'node:assert/strict'

import { parseCsv } from '../src/utils/printStatement.js'

test('parses quoted CSV fields, commas and escaped quotes', () => {
    const rows = parseCsv('Reference,Description,Amount\r\nREF1,"Rent, January",-850000\nREF2,"He said ""hi""",100\n')
    assert.deepEqual(rows, [
        ['Reference', 'Description', 'Amount'],
        ['REF1', 'Rent, January', '-850000'],
        ['REF2', 'He said "hi"', '100'],
    ])
})

test('ignores blank lines and handles a missing trailing newline', () => {
    assert.deepEqual(parseCsv('a,b\n\n1,2'), [['a', 'b'], ['1', '2']])
})
