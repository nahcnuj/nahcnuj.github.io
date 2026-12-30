import { describe, expect, it } from 'vitest'
import { parseSlots } from '../components/AdSlots'
import { AD_INTERVAL, MAX_ARTICLE_ADS, MIN_BLOCKS, injectArticleAdSlots } from './injectArticleAdSlots'

const makeSlots = (count: number) =>
  parseSlots(
    'VITE_AD_SLOTS_ARTICLE',
    JSON.stringify(Array.from({ length: count }, (_, i) => `<div>ad${i + 1}</div>`)),
  )

const makeArticle = (blockCount: number, withHeadings = false) => {
  const children = []
  for (let i = 1; i <= blockCount; i++) {
    if (withHeadings) children.push(<h2>見出し{i}</h2>)
    children.push(<p>段落{i}</p>)
  }
  return children
}

const render = async (blockCount: number, slotCount: number, withHeadings = false) =>
  await (<div>{injectArticleAdSlots(makeArticle(blockCount, withHeadings), makeSlots(slotCount))}</div>).toString()

describe('injectArticleAdSlots', () => {
  it('returns children unchanged when no slots are configured', () => {
    const children = makeArticle(40)
    expect(injectArticleAdSlots(children, [])).toBe(children)
  })

  it('does not inject ads into short articles', async () => {
    const html = await render(MIN_BLOCKS - 1, 4)
    expect(html).not.toContain('data-ad-slot="article-')
  })

  it('injects ad asides after every interval of content blocks in long articles', async () => {
    const html = await render(AD_INTERVAL * 4, 4)
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual([
      'data-ad-slot="article-1"',
      'data-ad-slot="article-2"',
      'data-ad-slot="article-3"',
    ])
    expect(html.indexOf('段落16')).toBeLessThan(html.indexOf('data-ad-slot="article-1"'))
    expect(html.indexOf('data-ad-slot="article-1"')).toBeLessThan(html.indexOf('段落17'))
    expect(html.indexOf('段落24')).toBeLessThan(html.indexOf('data-ad-slot="article-2"'))
    expect(html.indexOf('data-ad-slot="article-3"')).toBeGreaterThan(html.indexOf('段落32'))
  })

  it('limits the number of ads to the configured slots', async () => {
    const html = await render(AD_INTERVAL * 4, 2)
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual([
      'data-ad-slot="article-1"',
      'data-ad-slot="article-2"',
    ])
  })

  it('caps the number of injected ads', async () => {
    const html = await render(AD_INTERVAL * 10, 10)
    expect(html.match(/data-ad-slot="article-\d+"/g)).toHaveLength(MAX_ARTICLE_ADS)
  })

  it('does not count headings as content blocks', async () => {
    const html = await render(MIN_BLOCKS, 4, true)
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual(['data-ad-slot="article-1"'])
    expect(html.indexOf('段落16')).toBeLessThan(html.indexOf('data-ad-slot="article-1"'))
  })
})
