import { describe, expect, it } from 'vitest'
import { parseSlots } from '../app/lib/adSlots'

describe('parseSlots', () => {
  it('returns an empty list when unset or empty', () => {
    expect(parseSlots('VITE_AD_SLOTS_SP', undefined)).toEqual([])
    expect(parseSlots('VITE_AD_SLOTS_SP', '')).toEqual([])
    expect(parseSlots('VITE_AD_SLOTS_SP', '   ')).toEqual([])
  })

  it('parses a JSON array of ad slot tags', () => {
    expect(parseSlots('VITE_AD_SLOTS_PC_RIGHT', '["<div>ad1</div>", " <div>ad2</div> "]')).toEqual([
      '<div>ad1</div>',
      '<div>ad2</div>',
    ])
  })

  it('accepts a single raw ad tag', () => {
    expect(parseSlots('VITE_AD_SLOTS_SP', '<div>ad1</div>')).toEqual(['<div>ad1</div>'])
  })

  it('accepts multiline ad tags in a quoted array', () => {
    const value = '["\n<script src="a.js"></script>\n"\n,\n"<div>ad2</div>"\n]'
    expect(parseSlots('VITE_AD_SLOTS_PC_RIGHT', value)).toEqual(['<script src="a.js"></script>', '<div>ad2</div>'])
  })

  it('rejects arrays with empty or non-string entries', () => {
    expect(() => parseSlots('VITE_AD_SLOTS_SP', '{}')).toThrow('must be an array of non-empty strings')
    expect(() => parseSlots('VITE_AD_SLOTS_SP', '[""]')).toThrow('must be an array of non-empty strings')
    expect(() => parseSlots('VITE_AD_SLOTS_SP', '[1]')).toThrow('must be an array of non-empty strings')
  })
})
