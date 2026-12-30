import { css } from 'hono/css'
import { isValidElement, type Child, type JSXNode } from 'hono/jsx'
import type { AdSlotHtml } from '../components/AdSlots'

export const AD_INTERVAL = 8
export const MIN_BLOCKS = 16
export const MAX_ARTICLE_ADS = 4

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
  return [children]
}

function isContentBlock(node: Child): node is JSXNode {
  return isValidElement(node) && typeof node.tag === 'string' && CONTENT_BLOCK_TAGS.has(node.tag)
}

export function injectArticleAdSlots(children: Child, slots: AdSlotHtml[]): Child {
  if (slots.length === 0) return children

  const result: Child[] = []
  let blocks = 0
  let injected = 0
  const maxAds = Math.min(slots.length, MAX_ARTICLE_ADS)

  for (const node of flatten(children)) {
    result.push(node)
    if (isContentBlock(node)) {
      blocks++
      if (blocks >= MIN_BLOCKS && blocks % AD_INTERVAL === 0 && injected < maxAds) {
        result.push(
          <aside class={articleAdClass} data-ad-slot={`article-${injected + 1}`}>
            {slots[injected]}
          </aside>,
        )
        injected++
      }
    }
  }

  return result
}
