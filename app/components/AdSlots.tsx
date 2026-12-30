import { css } from 'hono/css'
import { raw } from 'hono/html'
import { type Child, Fragment, isValidElement, type JSXNode } from 'hono/jsx'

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

const CONTENT_BLOCK_TAGS = new Set(['p', 'pre', 'ul', 'ol', 'dl', 'figure', 'blockquote', 'table'])

const articleAdClass = css`
  min-height: 250px;
  margin-block: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  overflow: hidden;
`

function flatten(children: Child): Child[] {
  if (Array.isArray(children)) return children.flatMap(flatten)
  if (isValidElement(children) && children.tag === Fragment) {
    return flatten(children.props.children as Child)
  }
  return [children]
}

function isContentBlock(node: Child): node is JSXNode {
  return isValidElement(node) && typeof node.tag === 'string' && CONTENT_BLOCK_TAGS.has(node.tag)
}

export const resolveArticleAdSlots = (
  articleSlots: string | undefined,
  fallbackSlots: string | undefined,
): AdSlotHtml[] => {
  const value = articleSlots !== undefined && articleSlots.trim() !== '' ? articleSlots : fallbackSlots
  return parseSlots('VITE_AD_SLOTS_ARTICLE', value)
}

export function injectArticleAdSlots(
  children: Child,
  slots: AdSlotHtml[],
  options: { minBlocks?: number; interval?: number; maxAds?: number } = {},
): Child {
  if (slots.length === 0) return children
  const minBlocks = options.minBlocks ?? 12
  const interval = options.interval ?? 8
  const maxAds = options.maxAds ?? Math.min(slots.length, 4)

  const nodes = flatten(children)
  const totalBlocks = nodes.filter(isContentBlock).length
  if (totalBlocks < minBlocks) return children

  const result: Child[] = []
  let blocks = 0
  let injected = 0
  for (const node of nodes) {
    result.push(node)
    if (isContentBlock(node)) {
      blocks++
      if (blocks % interval === 0 && blocks < totalBlocks && injected < maxAds) {
        result.push(
          <aside class={articleAdClass} data-ad-slot={`article-${injected + 1}`}>
            {slots[injected % slots.length]}
          </aside>,
        )
        injected++
      }
    }
  }
  return result
}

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
