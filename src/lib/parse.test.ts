import { describe, expect, it } from 'vitest'
import { parseAmount, parseDate, parseExpenses } from './parse'

describe('parseDate', () => {
  it.each([
    ['2025-03-07', '2025-03-07'],
    ['3/7/2025', '2025-03-07'],
    ['03/072025', '2025-03-07'],
    ['2/30/2025', null],
    ['yesterday', null],
    ['2025-03-031', null],
    ['1/2/0099', null],
    ['2025-03-07T10:00:00', '2025-03-07'],
  ])('%s -> %s', (raw, expected) => expect(parseDate(raw)).toBe(expected))
})

describe('parseAmount', () => {
  it.each([
    ['$1,234.50', 1234.5],
    ['-12', 12],
    ['(8.25)', 8.25],
    ['n/a', null],
  ])('%s -> %s', (raw, expected) => expect(parseAmount(raw)).toBe(expected))
})

describe('parseExpenses', () => {
  it('reads case-insensitive headers and counts bad rows', () => {
    const csv = 'date,CATEGORY,Amount\n3/1/2025,Coffee,$4.50\nbad,Coffee,1\n3/2/2025,,3\n'
    expect(parseExpenses(csv)).toEqual({
      rows: [{ date: '2025-03-01', category: 'Coffee', amount: 4.5 }],
      skipped: 2,
    })
  })

  it('explains missing columns', () => {
    expect(parseExpenses('when,what\n1,2').error).toMatch(/Date, Category and Amount/)
  })
})
