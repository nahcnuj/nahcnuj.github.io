import { css } from 'hono/css'
import type { Child } from 'hono/jsx'
import { jsxRenderer } from 'hono/jsx-renderer'
import AdSlots from '../components/AdSlots'
import RootFooter from '../components/RootFooter'
import RootHeader from '../components/RootHeader'
import RootLayout from '../components/RootLayout'
import SideNav from '../components/SideNav'
import { SITE_URL } from '../lib/site'
import type { Frontmatter } from '../types'

const wrapperClass = css`
  @media screen and (min-width: 1200px) {
    display: flex;
    align-items: flex-start;
  }
`

const mainClass = css`
  @media screen and (min-width: 1200px) {
    flex: 0 0 1000px;
    max-width: 1000px;
  }
`

const leftSideClass = css`
  @media screen and (max-width: 1359px) {
    display: none;
  }

  @media screen and (min-width: 1360px) {
    flex: 1 1 0;
    min-width: 180px;
    position: sticky;
    top: 0;
    height: 100vh;

    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
  }
`

const rightSideClass = css`
  @media screen and (max-width: 1199px) {
    display: none;
  }

  @media screen and (min-width: 1200px) {
    min-width: 180px;
    width: calc(100vw - 1020px);
    flex: 0 0 auto;
    position: sticky;
    top: 0;
    height: 100vh;
    overflow-y: auto;

    display: flex;
    flex-direction: column;
  }

  @media screen and (min-width: 1360px) {
    flex: 1 1 0;
    width: auto;
  }
`

export default jsxRenderer(
  (
    {
      children,
      frontmatter: { title, description, usemath: useMath, thumbnail, downloadAdPopup, ...props } = { title: 'Untitled' },
    }: {
      children?: Child
      frontmatter?: Partial<Frontmatter>
    },
    c,
  ) => {
    const reqPath = c?.req?.path ?? '/'
    const ogImagePath = reqPath === '/' ? 'index' : reqPath.replace(/^\//, '').replace(/\.html$/, '')
    const openGraph = {
      url: `${SITE_URL}${reqPath}`,
      image:
        typeof thumbnail === 'string'
          ? { url: thumbnail, alt: title ?? '' }
          : (thumbnail ?? { url: `${SITE_URL}/ogp/${ogImagePath}.png`, alt: title ?? '' }),
    }

    return (
      <RootLayout
        title={title ?? ''}
        description={description}
        openGraph={openGraph}
        useMath={useMath}
        downloadAdPopup={downloadAdPopup === true}
      >
        <div class={wrapperClass}>
          <div class={leftSideClass} />
          <main class={mainClass}>
            {(props.showHeader ?? true) && <RootHeader />}
            {children}
            <AdSlots placement="sp" value={import.meta.env.VITE_AD_SLOTS_SP} />
            {(props.showFooter ?? true) && <RootFooter />}
          </main>
          <div class={rightSideClass}>
            <div class={css`max-height:50vh;overflow-y:auto`}>
              <SideNav>{children}</SideNav>
            </div>
            <AdSlots placement="pc-right" value={import.meta.env.VITE_AD_SLOTS_PC_RIGHT} />
          </div>
        </div>
      </RootLayout>
    )
  },
)
