import { css } from 'hono/css'
import { raw } from 'hono/html'
import { PC_RIGHT_AD_SLOTS, SP_AD_SLOTS } from '../lib/adSlots'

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

export function PcRightAdSlots() {
  if (PC_RIGHT_AD_SLOTS.length === 0) return null
  return (
    <div class={rightColumnClass}>
      {PC_RIGHT_AD_SLOTS.map((slot, i) => (
        <aside class={slotClass} data-ad-slot={`pc-right-${i + 1}`}>
          {raw(slot)}
        </aside>
      ))}
    </div>
  )
}

export function SpAdSlots() {
  if (SP_AD_SLOTS.length === 0) return null
  return (
    <div
      class={css`
        display: flex;
        flex-direction: column;
        gap: 1rem;
        align-items: center;
        @media screen and (min-width: 1200px) {
          display: none;
        }
      `}
    >
      {SP_AD_SLOTS.map((slot, i) => (
        <aside class={slotClass} data-ad-slot={`sp-${i + 1}`}>
          {raw(slot)}
        </aside>
      ))}
    </div>
  )
}
