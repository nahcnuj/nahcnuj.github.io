import { describe, expect, it } from 'vitest'
import { parseSlots } from '../app/components/AdSlots'

const html = (value: string | undefined, name = 'VITE_AD_SLOTS_SP') =>
  parseSlots(name, value).map((slot) => slot.toString())

describe('parseSlots', () => {
  it('returns an empty list when unset or empty', () => {
    expect(html(undefined)).toEqual([])
    expect(html('')).toEqual([])
    expect(html('   ')).toEqual([])
  })

  it('parses a JSON array of ad slot tags as HTML', () => {
    const slots = parseSlots('VITE_AD_SLOTS_PC_RIGHT', '["<div>ad1</div>", " <div>ad2</div> "]')
    expect(slots.map((slot) => slot.toString())).toEqual(['<div>ad1</div>', '<div>ad2</div>'])
    expect(slots.every((slot) => slot.isEscaped)).toBe(true)
  })

  it('accepts a single raw ad tag', () => {
    expect(html('<div>ad1</div>')).toEqual(['<div>ad1</div>'])
  })

  it('accepts multiline ad tags in a quoted array', () => {
    const value = '["\n<script src="a.js"></script>\n"\n,\n"<div>ad2</div>"\n]'
    expect(html(value, 'VITE_AD_SLOTS_PC_RIGHT')).toEqual(['<script src="a.js"></script>', '<div>ad2</div>'])
  })

  it('rejects arrays with empty or non-string entries', () => {
    expect(() => parseSlots('VITE_AD_SLOTS_SP', '{}')).toThrow('must be an array of non-empty HTML strings')
    expect(() => parseSlots('VITE_AD_SLOTS_SP', '[""]')).toThrow('must be an array of non-empty HTML strings')
    expect(() => parseSlots('VITE_AD_SLOTS_SP', '[1]')).toThrow('must be an array of non-empty HTML strings')
  })

  it('rejects values that are not HTML', () => {
    expect(() => parseSlots('VITE_AD_SLOTS_SP', 'not html')).toThrow('must be an array of non-empty HTML strings')
  })
})
