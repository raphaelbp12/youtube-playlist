import { describe, expect, it } from 'vitest'
import { floorToHundredths, formatTime, parseTime } from './time'

describe('floorToHundredths', () => {
  it.each([
    [100.006, 100],
    [100.01, 100.01],
    [100.1, 100.1],
    [0.3, 0.3],
    [0.29, 0.29],
    [1.15, 1.15],
    [0, 0],
  ])('floors %s to %s', (seconds, expected) => {
    expect(floorToHundredths(seconds)).toBe(expected)
  })
})

describe('formatTime', () => {
  it.each([
    [0, '0:00.00'],
    [1.23, '0:01.23'],
    [5.25, '0:05.25'],
    [83.5, '1:23.50'],
    [599.996, '10:00.00'],
    [3723.4, '1:02:03.40'],
  ])('formats %s as %s', (seconds, text) => {
    expect(formatTime(seconds)).toBe(text)
  })
})

describe('parseTime', () => {
  it.each([
    ['90', 90],
    ['90.55', 90.55],
    ['90.556', 90.56],
    ['1:02.34', 62.34],
    ['1:30', 90],
    ['1:30.5', 90.5],
    [' 0:05.00 ', 5],
    ['1:02:03.4', 3723.4],
  ])('parses %s as %s', (text, seconds) => {
    expect(parseTime(text)).toBe(seconds)
  })

  it.each(['', '1:', ':30', 'abc', '1:60', '1:60:00', '-5', '1:2:3:4', '1.5:00'])(
    'rejects %j',
    (text) => {
      expect(parseTime(text)).toBeNull()
    },
  )

  it('round-trips with formatTime', () => {
    for (const seconds of [0, 0.01, 0.1, 59.99, 61.23, 100.01, 3599.99, 3600]) {
      expect(parseTime(formatTime(seconds))).toBe(seconds)
    }
  })
})
