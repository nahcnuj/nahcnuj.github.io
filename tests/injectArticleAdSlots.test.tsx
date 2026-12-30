import { type Child, Fragment } from 'hono/jsx'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { injectArticleAdSlots, parseSlots, resolveArticleAdSlots } from '../app/components/AdSlots'
import Article from '../app/components/Article'

const makeSlots = (count: number) =>
  parseSlots('VITE_AD_SLOTS_ARTICLE', JSON.stringify(Array.from({ length: count }, (_, i) => `<div>ad${i + 1}</div>`)))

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

describe('resolveArticleAdSlots', () => {
  it('uses VITE_AD_SLOTS_ARTICLE when configured', () => {
    const slots = resolveArticleAdSlots('<div>in-article</div>', '<div>fallback</div>')
    expect(slots.map((slot) => slot.toString())).toEqual(['<div>in-article</div>'])
  })

  it('falls back to VITE_AD_SLOTS_SP when VITE_AD_SLOTS_ARTICLE is unset or blank', () => {
    for (const articleSlots of [undefined, '', '   ']) {
      const slots = resolveArticleAdSlots(articleSlots, '<div>fallback</div>')
      expect(slots.map((slot) => slot.toString())).toEqual(['<div>fallback</div>'])
    }
  })

  it('returns an empty list when neither variable is configured', () => {
    expect(resolveArticleAdSlots(undefined, undefined)).toEqual([])
  })
})

describe('injectArticleAdSlots', () => {
  it('returns children unchanged when no slots are configured', () => {
    const children = makeArticle(40)
    expect(injectArticleAdSlots(children, [])).toBe(children)
  })

  it('returns children unchanged when an article has fewer than minBlocks content blocks', () => {
    const children = makeArticle(11)
    expect(injectArticleAdSlots(children, makeSlots(4))).toBe(children)
  })

  it('injects ad asides after every interval of content blocks in long articles', async () => {
    const html = await render(40, 4)
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual([
      'data-ad-slot="article-1"',
      'data-ad-slot="article-2"',
      'data-ad-slot="article-3"',
      'data-ad-slot="article-4"',
    ])
    expect(html.indexOf('段落8')).toBeLessThan(html.indexOf('data-ad-slot="article-1"'))
    expect(html.indexOf('data-ad-slot="article-1"')).toBeLessThan(html.indexOf('段落9'))
    expect(html.indexOf('段落16')).toBeLessThan(html.indexOf('data-ad-slot="article-2"'))
    expect(html.indexOf('段落24')).toBeLessThan(html.indexOf('data-ad-slot="article-3"'))
    expect(html.indexOf('段落32')).toBeLessThan(html.indexOf('data-ad-slot="article-4"'))
  })

  it('does not place an ad after the final content block', async () => {
    const html = await render(16, 4)
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual(['data-ad-slot="article-1"'])
    expect(html.indexOf('data-ad-slot="article-1"')).toBeLessThan(html.indexOf('段落16'))
  })

  it('limits the number of ads to the configured slots', async () => {
    const html = await render(40, 2)
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual(['data-ad-slot="article-1"', 'data-ad-slot="article-2"'])
  })

  it('caps the number of injected ads', async () => {
    const html = await render(80, 10)
    expect(html.match(/data-ad-slot="article-\d+"/g)).toHaveLength(4)
  })

  it('does not count headings as content blocks', async () => {
    const html = await render(16, 4, true)
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual(['data-ad-slot="article-1"'])
    expect(html.indexOf('段落8')).toBeLessThan(html.indexOf('data-ad-slot="article-1"'))
  })

  it('flattens nested children arrays and ignores trailing null siblings', async () => {
    const children: Child = [makeArticle(20), null]
    const html = await (<div>{injectArticleAdSlots(children, makeSlots(4))}</div>).toString()
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual(['data-ad-slot="article-1"', 'data-ad-slot="article-2"'])
    expect(html.indexOf('段落16')).toBeLessThan(html.indexOf('data-ad-slot="article-2"'))
    expect(html.indexOf('data-ad-slot="article-2"')).toBeLessThan(html.indexOf('段落17'))
  })

  it('unwraps Fragment children like MDX content wrapped in a Fragment', async () => {
    const children: Child = [<Fragment>{makeArticle(20)}</Fragment>, null]
    const html = await (<div>{injectArticleAdSlots(children, makeSlots(4))}</div>).toString()
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual(['data-ad-slot="article-1"', 'data-ad-slot="article-2"'])
    expect(html.indexOf('段落8')).toBeLessThan(html.indexOf('data-ad-slot="article-1"'))
    expect(html.indexOf('data-ad-slot="article-1"')).toBeLessThan(html.indexOf('段落9'))
  })

  it('reuses a single slot up to options.maxAds when requested', async () => {
    const children = makeArticle(40)
    const html = await (<div>{injectArticleAdSlots(children, makeSlots(1), { maxAds: 3 })}</div>).toString()
    expect(html.match(/data-ad-slot="article-\d+"/g)).toEqual([
      'data-ad-slot="article-1"',
      'data-ad-slot="article-2"',
      'data-ad-slot="article-3"',
    ])
  })
})

describe('Article in-article ad slots', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  const renderArticle = (currentPath: string, articleEnv?: string, spEnv?: string) => {
    if (articleEnv === undefined) vi.stubEnv('VITE_AD_SLOTS_ARTICLE', '')
    else vi.stubEnv('VITE_AD_SLOTS_ARTICLE', articleEnv)
    if (spEnv === undefined) vi.stubEnv('VITE_AD_SLOTS_SP', '')
    else vi.stubEnv('VITE_AD_SLOTS_SP', spEnv)
    const tree = (
      <Article currentPath={currentPath}>
        <Fragment>{makeArticle(40)}</Fragment>
      </Article>
    )
    return tree.toString()
  }

  it('injects fallback SP slots inside article when VITE_AD_SLOTS_ARTICLE is unset', async () => {
    const html = await renderArticle('/essays/example.html', undefined, '<div>sp-ad</div>')
    const article = html.slice(html.indexOf('<article>'), html.indexOf('</article>'))
    expect(article.match(/data-ad-slot="article-\d+"/g)).toEqual([
      'data-ad-slot="article-1"',
      'data-ad-slot="article-2"',
      'data-ad-slot="article-3"',
    ])
    expect(article).toContain('<div>sp-ad</div>')
  })

  it('uses VITE_AD_SLOTS_ARTICLE over VITE_AD_SLOTS_SP when set', async () => {
    const html = await renderArticle('/essays/example.html', '<div>article-ad</div>', '<div>sp-ad</div>')
    const article = html.slice(html.indexOf('<article>'), html.indexOf('</article>'))
    expect(article).toContain('<div>article-ad</div>')
    expect(article).not.toContain('<div>sp-ad</div>')
  })

  it('does not inject in-article ads into index pages or when no slots are configured', async () => {
    const indexHtml = await renderArticle('/essays/index.html', undefined, '<div>sp-ad</div>')
    expect(indexHtml).not.toContain('data-ad-slot="article-')

    const noEnvHtml = await renderArticle('/essays/example.html', undefined, undefined)
    expect(noEnvHtml).not.toContain('data-ad-slot="article-')
  })
})
