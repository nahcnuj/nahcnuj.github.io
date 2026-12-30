import { css } from 'hono/css'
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

const slotClass = css`
  min-height: 250px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  overflow: hidden;
`

const rightColumnClass = css`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 0.5rem;
`

const spColumnClass = css`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
  @media screen and (min-width: 1200px) {
    display: none;
  }
`

export default function AdSlots({ placement, value }: { placement: 'pc-right' | 'sp'; value: string | undefined }) {
  const name = placement === 'pc-right' ? 'VITE_AD_SLOTS_PC_RIGHT' : 'VITE_AD_SLOTS_SP'
  const slots = parseSlots(name, value)
  if (slots.length === 0) return null
  return (
    <div class={placement === 'pc-right' ? rightColumnClass : spColumnClass}>
      {slots.map((slot, i) => (
        <aside class={slotClass} data-ad-slot={`${placement}-${i + 1}`}>
          {slot}
        </aside>
      ))}
    </div>
  )
}
