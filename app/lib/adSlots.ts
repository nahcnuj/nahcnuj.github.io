import { raw } from 'hono/html'

export type AdSlotHtml = ReturnType<typeof raw>

export const parseSlots = (name: string, value: string | undefined): AdSlotHtml[] => {
  if (value === undefined || value.trim() === '') return []
  const trimmed = value.trim()
  let slots: string[]
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const parsed: unknown = JSON.parse(trimmed)
      if (!Array.isArray(parsed) || parsed.some((entry) => typeof entry !== 'string' || entry.trim() === '')) {
        throw new Error(`${name}: must be an array of non-empty HTML strings`)
      }
      slots = parsed.map((entry) => entry.trim())
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error
      slots = trimmed
        .slice(1, -1)
        .trim()
        .replace(/^"|"$/g, '')
        .split(/"\s*,\s*"/)
        .map((part) => part.trim())
        .filter(Boolean)
      if (slots.length === 0) throw new Error(`${name}: must be an array of non-empty HTML strings`)
    }
  } else if (/<[a-z!/]/i.test(trimmed)) {
    slots = [trimmed]
  } else {
    throw new Error(`${name}: must be an array of non-empty HTML strings`)
  }
  return slots.map((slot) => raw(slot))
}

const readEnv = (name: string): string | undefined => {
  const meta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[name]
  if (meta !== undefined) return meta
  return typeof process !== 'undefined' ? process.env[name] : undefined
}

export const PC_RIGHT_AD_SLOTS = parseSlots('VITE_AD_SLOTS_PC_RIGHT', readEnv('VITE_AD_SLOTS_PC_RIGHT'))
export const SP_AD_SLOTS = parseSlots('VITE_AD_SLOTS_SP', readEnv('VITE_AD_SLOTS_SP'))
