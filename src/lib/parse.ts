import Papa from 'papaparse'
import type { Expense } from './types'

export interface ParseResult {
  rows: Expense[]
  skipped: number
  error?: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Accepts YYYY-MM-DD, M/D/YYYY and the M/DDYYYY typo (missing slash) that real
 * bank exports contained. Returns an ISO day or null.
 */
export function parseDate(raw: string): string | null {
  const s = raw.trim()
  let y: number, m: number, d: number
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/.exec(s)
  if (match) {
    ;[y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])]
  } else if ((match = /^(\d{1,2})\/(\d{1,2})\/?(\d{4})$/.exec(s))) {
    ;[m, d, y] = [Number(match[1]), Number(match[2]), Number(match[3])]
  } else {
    return null
  }
  if (y < 1900) return null
  const date = new Date(Date.UTC(y, m - 1, d))
  if (date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null
  return `${y}-${pad(m)}-${pad(d)}`
}

/** "$1,234.50", "(12.00)" and "-12" all become positive amounts: a face shows how much moved. */
export function parseAmount(raw: string): number | null {
  const n = Number.parseFloat(raw.replace(/[^0-9.-]/g, ''))
  return Number.isFinite(n) ? Math.abs(n) : null
}

const findColumn = (fields: string[], name: string) =>
  fields.find((f) => f.trim().toLowerCase() === name)

export function parseExpenses(csv: string): ParseResult {
  const { data, meta } = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: 'greedy',
  })
  const fields = meta.fields ?? []
  const [date, category, amount] = ['date', 'category', 'amount'].map((name) => findColumn(fields, name))
  if (!date || !category || !amount) {
    return { rows: [], skipped: 0, error: 'The CSV needs Date, Category and Amount columns.' }
  }
  return readRows(data, { date, category, amount })
}

function readRows(data: Record<string, string>[], cols: Record<'date' | 'category' | 'amount', string>): ParseResult {
  const rows: Expense[] = []
  let skipped = 0
  for (const row of data) {
    const date = parseDate(row[cols.date] ?? '')
    const category = (row[cols.category] ?? '').trim()
    const amount = parseAmount(row[cols.amount] ?? '')
    if (date && category && amount !== null) rows.push({ date, category, amount })
    else skipped++
  }
  if (rows.length === 0) return { rows, skipped, error: 'No valid rows found in this file.' }
  return { rows, skipped }
}
