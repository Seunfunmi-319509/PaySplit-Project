// Builds a print-ready account statement from the API's CSV export so the
// browser can save it as a PDF (PRD FR-22/FR-23). The API only exports CSV,
// so every row and total comes from that export: nothing is invented.
// Values are inserted with textContent, never as HTML.

export function parseCsv(text) {
    const rows = []
    let row = []
    let field = ''
    let quoted = false

    for (let index = 0; index < text.length; index += 1) {
        const char = text[index]

        if (quoted) {
            if (char === '"' && text[index + 1] === '"') {
                field += '"'
                index += 1
            } else if (char === '"') {
                quoted = false
            } else {
                field += char
            }
        } else if (char === '"') {
            quoted = true
        } else if (char === ',') {
            row.push(field)
            field = ''
        } else if (char === '\n' || char === '\r') {
            if (char === '\r' && text[index + 1] === '\n') index += 1
            row.push(field)
            if (row.some(value => value !== '')) rows.push(row)
            row = []
            field = ''
        } else {
            field += char
        }
    }

    row.push(field)
    if (row.some(value => value !== '')) rows.push(row)

    return rows
}

export default async function printStatement(blob, { title = 'PaySplit account statement', period = '' } = {}) {
    const rows = parseCsv(await blob.text())
    const [header = [], ...body] = rows

    const frame = document.createElement('iframe')
    frame.setAttribute('aria-hidden', 'true')
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'
    document.body.appendChild(frame)

    const doc = frame.contentDocument
    doc.title = title

    const style = doc.createElement('style')
    style.textContent = `
        @page { size: A4 landscape; margin: 14mm; }
        body { font: 10px/1.4 Inter, Arial, sans-serif; color: #171918; }
        h1 { font-size: 18px; margin: 0 0 4px; }
        p { margin: 0 0 12px; color: #475467; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 6px 8px; border-bottom: 1px solid #e4e4e4; text-align: left; vertical-align: top; }
        th { background: #f7f7f7; font-weight: 600; }
        tr { break-inside: avoid; }
    `
    doc.head.appendChild(style)

    const heading = doc.createElement('h1')
    heading.textContent = title
    const meta = doc.createElement('p')
    meta.textContent = [
        period,
        `${body.length} transaction${body.length === 1 ? '' : 's'}`,
        `Generated ${new Date().toLocaleString('en-NG', { timeZone: 'Africa/Lagos' })} (WAT)`,
    ].filter(Boolean).join(' · ')

    const table = doc.createElement('table')
    const thead = table.createTHead().insertRow()
    header.forEach(label => {
        const cell = doc.createElement('th')
        cell.scope = 'col'
        cell.textContent = label
        thead.appendChild(cell)
    })
    const tbody = table.createTBody()
    if (body.length === 0) {
        const cell = tbody.insertRow().insertCell()
        cell.colSpan = Math.max(header.length, 1)
        cell.textContent = 'No transactions in this period.'
    }
    body.forEach(values => {
        const tr = tbody.insertRow()
        values.forEach(value => { tr.insertCell().textContent = value })
    })

    doc.body.append(heading, meta, table)

    await new Promise(resolve => setTimeout(resolve, 50))
    frame.contentWindow.focus()
    frame.contentWindow.print()
    setTimeout(() => frame.remove(), 60_000)
}
