import { describe, expect, it } from 'vitest'
import { addDays, daysOfWeek, isValidDate, weekStartOf } from '../shared/dates.js'

describe('weeks', () => {
  it('start on Monday and end on Sunday', () => {
    expect(weekStartOf('2026-12-21')).toBe('2026-12-21') // Monday
    expect(weekStartOf('2026-12-27')).toBe('2026-12-21') // Sunday
    expect(weekStartOf('2026-12-28')).toBe('2026-12-28')
    expect(daysOfWeek('2026-12-28').at(-1)).toBe('2027-01-03')
  })

  it('handles leap years and rejects impossible dates', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(isValidDate('2026-02-30')).toBe(false)
    expect(isValidDate('14-01-2026')).toBe(false)
  })
})
