import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

const paths = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>https?:\/\/[^/]+(.*?)<\/loc>/g)].map((m) => m[1])
const isPhone = (page: Page) => page.viewportSize()!.width < 861
/** Keeps the 3D scene out of tests that are about something else. */
const without3D = (page: Page) => page.route('**/assets/engine-*.js', (route) => route.abort())
const openMenu = async (page: Page) => { if (isPhone(page)) await page.getByRole('button', { name: 'Menu' }).click() }

test('every page opens without errors and fits the screen', async ({ page }) => {
  await without3D(page)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`))
  for (const path of paths) {
    const answer = await page.goto(path)
    expect(answer?.status(), path).toBe(200)
    await expect(page.locator('h1')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} scrolls sideways`).toBeLessThanOrEqual(0)
  }
  expect(errors).toEqual([])
})

/** How many pixels of the solid P are painted, and how far the canvas is from the left edge. */
const markOf = (page: Page) => page.locator('.opening-mark').evaluate((el: HTMLCanvasElement) => {
  const data = el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data
  let painted = 0
  for (let i = 3; i < data.length; i += 4 * 97) if (data[i] > 200) painted++
  return { painted, box: el.getBoundingClientRect().toJSON() as DOMRect }
})
const scrollBy = (page: Page, screens: number) => page.evaluate((n) => scrollTo({ top: document.querySelector<HTMLElement>('.opening-stage')!.offsetHeight * n, behavior: 'instant' }), screens)
/** To the place where the opening has left and the flight begins. */
const toFlight = (page: Page) => scrollBy(page, 2.05)

test('the logo is on screen before the 3D scene has loaded, and moves', async ({ page }) => {
  await without3D(page)
  await page.goto('/')
  await expect.poll(async () => (await markOf(page)).painted).toBeGreaterThan(300)
  const picture = () => page.locator('.opening-mark').evaluate((el: HTMLCanvasElement) => el.toDataURL().length)
  const first = await picture()
  await expect.poll(picture).not.toBe(first)
})

const slideName = (page: Page) => page.locator('.opening-pick').getByRole('link').first()

test('the slides start with process automation and move by themselves', async ({ page }) => {
  await without3D(page)
  await page.goto('/')
  await expect(slideName(page)).toHaveText('Process automation')
  await expect(slideName(page)).toHaveText('Design my app', { timeout: 8000 })
  await expect(slideName(page)).toHaveText('E-Business Suite', { timeout: 8000 })
})

test('the slides follow a swipe to both sides', async ({ page }) => {
  await without3D(page)
  await page.goto('/')
  const { width, height } = page.viewportSize()!
  const swipe = async (from: number, to: number) => {
    await page.mouse.move(width * from, height * 0.6)
    await page.mouse.down()
    await page.mouse.move(width * to, height * 0.6, { steps: 6 })
    await page.mouse.up()
  }
  await expect(slideName(page)).toHaveText('Process automation')
  await swipe(0.8, 0.3)
  await expect(slideName(page)).toHaveText('Design my app', { timeout: 1000 })
  await swipe(0.3, 0.8)
  await expect(slideName(page)).toHaveText('Process automation', { timeout: 1000 })
  // A swipe that starts on the button does not open the page behind it.
  const button = (await slideName(page).boundingBox())!
  await page.mouse.move(button.x + button.width - 20, button.y + button.height / 2)
  await page.mouse.down()
  await page.mouse.move(button.x + button.width - 200, button.y + button.height / 2, { steps: 6 })
  await page.mouse.up()
  await expect(slideName(page)).toHaveText('Design my app', { timeout: 1000 })
  expect(new URL(page.url()).pathname).toBe('/')
})

test('a finger swipes the slides, and still scrolls the page', async ({ page }) => {
  test.skip(!isPhone(page), 'needs a touch screen')
  await without3D(page)
  await page.goto('/')
  await expect(slideName(page)).toHaveText('Process automation')
  const touch = await page.context().newCDPSession(page)
  const swipe = async (from: [number, number], to: [number, number]) => {
    const at = (t: number) => [{ x: from[0] + (to[0] - from[0]) * t, y: from[1] + (to[1] - from[1]) * t }]
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) })
    for (let i = 1; i <= 8; i++) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(i / 8) })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  await swipe([320, 400], [90, 410])
  await expect(slideName(page)).toHaveText('Design my app', { timeout: 1000 })
  await swipe([200, 600], [205, 200])
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(150)
  await expect(slideName(page)).toHaveText('Design my app')
})

test('a sideways swipe on a trackpad moves one slide', async ({ page }) => {
  test.skip(isPhone(page), 'needs a trackpad')
  await without3D(page)
  await page.goto('/')
  await expect(slideName(page)).toHaveText('Process automation')
  await page.mouse.move(500, 400)
  for (let i = 0; i < 12; i++) await page.mouse.wheel(30, 0)
  await expect(slideName(page)).toHaveText('Design my app', { timeout: 1000 })
})

test('the home page shows School Digitalization and leaves out Police Automation', async ({ page }) => {
  await without3D(page)
  await page.goto('/')
  await expect(page.locator('.opening-dots button')).toHaveCount(7)
  await expect(page.locator('.sols b')).toHaveText(['E-Business Suite', 'University Digitalization', 'School Digitalization', 'Medical College Digitalization', 'Digital Marketing', 'Something else?'])
  await expect(page.locator('#main').getByText(/police/i)).toHaveCount(0)
  await page.getByRole('button', { name: 'Show School Digitalization' }).click()
  await slideName(page).click()
  await expect(page).toHaveURL(/school-management-system$/)
  await expect(page.locator('h1')).toBeVisible()
})

test('the app and website slide has its own headline and leads to both services', async ({ page }) => {
  await without3D(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Show Apps and CMS websites' }).click()
  await expect(page.locator('.opening-words .other')).toHaveText('Design your app.Launch your CMS website.')
  await expect(page.locator('h1')).toHaveCount(1)
  await page.getByRole('link', { name: 'Launch my website' }).click()
  await expect(page).toHaveURL(/\/services\/digital-marketing-with-cms$/)
})

test('the logo lands exactly on the logo of the flight', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.journey.is-live')).toBeAttached({ timeout: 30_000 })
  await scrollBy(page, 1.3)
  await page.waitForTimeout(1500)
  const { box } = await markOf(page)
  const goal = (await page.locator('.opening-logo').boundingBox())!
  expect(Math.abs(box.x + box.width / 2 - (goal.x + goal.width / 2))).toBeLessThan(8)
  expect(Math.abs(box.y + box.height / 2 - (goal.y + goal.height / 2))).toBeLessThan(8)
  await toFlight(page)
  await expect(page.locator('.opening-mark')).toHaveCSS('opacity', '0')
})

test('the 3D scene takes over and follows the visitor to the end', async ({ page }) => {
  await page.goto('/')
  await toFlight(page)
  await expect(page.locator('.scene.is-ready')).toBeVisible({ timeout: 60_000 })
  await expect(page.locator('.stills')).toHaveClass(/is-past/)
  for (const still of await page.locator('.still').all()) await expect(still).toBeHidden()
  await page.getByRole('button', { name: 'Finish' }).click()
  await expect(page.getByRole('heading', { name: 'Now bring us yours' })).toBeVisible({ timeout: 30_000 })
})

test('no shader is built once the logo moves', async ({ page }) => {
  await page.addInitScript(() => {
    const heavy: number[] = ((window as unknown as { heavy: number[] }).heavy = [])
    const gl = WebGL2RenderingContext.prototype as unknown as Record<string, (...a: unknown[]) => unknown>
    for (const name of ['compileShader', 'linkProgram']) {
      const original = gl[name]
      gl[name] = function (...a) { heavy.push(performance.now()); return original.apply(this, a) }
    }
  })
  const heavy = () => page.evaluate(() => (window as unknown as { heavy: number[] }).heavy.length)
  await page.goto('/')
  await toFlight(page)
  await expect(page.locator('.scene.is-ready')).toBeVisible({ timeout: 90_000 })
  const before = await heavy()
  expect(before).toBeGreaterThan(0)
  await page.waitForTimeout(3000)
  // The whole flight, from the logo to the end.
  await page.getByRole('button', { name: 'Finish' }).click()
  await expect(page.getByRole('heading', { name: 'Now bring us yours' })).toBeVisible({ timeout: 30_000 })
  expect(await heavy()).toBe(before)
})

test('the scene also starts on a phone with few frames and a browser that never says when drawing is done', async ({ page }) => {
  await page.addInitScript(() => {
    const frame = window.requestAnimationFrame.bind(window)
    let last = 0
    window.requestAnimationFrame = (run) => {
      const wait = (t: number): number => (t - last < 29 ? frame(wait) : (setTimeout(() => { last = t }), run(t), 0))
      return frame(wait)
    }
    WebGL2RenderingContext.prototype.clientWaitSync = () => WebGL2RenderingContext.TIMEOUT_EXPIRED
  })
  await page.goto('/')
  await toFlight(page)
  await expect(page.locator('.scene.is-ready')).toBeVisible({ timeout: 40_000 })
  await expect(page.locator('.opening')).toBeHidden()
})

test('the still logo keeps its place until the scene takes over', async ({ page }) => {
  await page.goto('/')
  await scrollBy(page, 2)
  const width = () => page.locator('.opening-logo').evaluate((el) => el.getBoundingClientRect().width / (el as HTMLElement).offsetWidth)
  await expect(page.locator('.journey.is-live')).toBeVisible({ timeout: 30_000 })
  await page.waitForTimeout(500)
  expect(await width()).toBeCloseTo(1, 2)
})

test('the opening moves before the scene is ready', async ({ page }) => {
  await without3D(page)
  await page.goto('/')
  await toFlight(page)
  const place = () => page.locator('.opening-light').evaluate((el) => getComputedStyle(el).transform)
  const first = await place()
  await expect.poll(place).not.toBe(first)
})

test('someone who scrolls before the scene is ready sees the still pictures', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.journey.is-live')).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => scrollTo(0, document.querySelector<HTMLElement>('.journey')!.offsetTop + innerHeight + (document.querySelector<HTMLElement>('.journey')!.offsetHeight - 2 * innerHeight) / 5))
  await expect(page.getByRole('heading', { name: 'E-Business Suite', exact: true }).first()).toBeVisible()
  await expect(page.locator('.still').first()).toBeVisible()
  await expect(page.locator('.scene.is-ready')).toBeVisible({ timeout: 90_000 })
  await expect(page.locator('.stills')).toBeHidden({ timeout: 20_000 }) // a machine without a graphics chip fades slowly
})

test('the home page fetches a photograph only when the visitor comes near it', async ({ page }) => {
  await without3D(page)
  const asked: string[] = []
  page.on('request', (r) => { if (r.url().includes('/photos/')) asked.push(r.url()) })
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  expect(asked).toEqual([])
  await page.locator('.sols').scrollIntoViewIfNeeded()
  await expect.poll(() => page.locator('.sols img').first().evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0)
})

test('pointing at a link fetches the photograph of the page behind it', async ({ page }) => {
  test.skip(isPhone(page), 'a phone has no pointer')
  await without3D(page)
  await page.goto('/')
  const photo = page.waitForRequest(/\/photos\//)
  await page.locator('.opening-pick').getByRole('link').hover()
  await photo
})

test('the footer lists the sections in the agreed order and leads back to the top', async ({ page }) => {
  await page.goto('/about/')
  const footer = page.locator('.footer')
  await footer.scrollIntoViewIfNeeded()
  await expect(footer.locator('h2')).toHaveText(['Products', 'Services', 'Solutions', 'Company'])
  await expect(footer.getByRole('link', { name: 'hello@purpletech.in' })).toHaveAttribute('href', 'mailto:hello@purpletech.in')
  await footer.getByRole('button', { name: 'Back to top' }).click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('the robot in the footer jumps over the paperwork', async ({ page }) => {
  await page.goto('/contact/')
  await page.locator('.walk').scrollIntoViewIfNeeded()
  await page.locator('.walk-play button').click()
  await expect(page.locator('.walk')).toHaveClass(/is-up/)
  await expect(page.locator('.walk')).not.toHaveClass(/is-up/)
})

test('jumping down the page leaves no logo floating over it', async ({ page }) => {
  await without3D(page)
  await page.goto('/')
  await expect.poll(async () => (await markOf(page)).painted).toBeGreaterThan(300)
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await expect(page.locator('.opening-mark')).toHaveCSS('opacity', '0')
})

test('every service hangs on the wheel and can be opened', async ({ page }) => {
  await without3D(page)
  await page.goto('/')
  const cards = page.locator('.wheel .hang')
  await expect(cards.locator('h3')).toHaveText(['Websites with AI', 'Applications with AI', 'Digital marketing with CMS', 'Process automation', 'Rollout and support'])
  if (!isPhone(page)) {
    await expect(page.locator('.wheel.is-live')).toBeAttached()
    await page.evaluate(() => { const w = document.querySelector<HTMLElement>('.wheel')!; scrollTo({ top: w.offsetTop + ((w.offsetHeight - innerHeight) * 4) / 5, behavior: 'instant' }) })
  }
  await cards.nth(3).click()
  await expect(page).toHaveURL(/\/services\/process-automation$/)
})

test('the menu shows the sections in the agreed order and opens a service', async ({ page }) => {
  await without3D(page)
  await page.goto('/')
  await openMenu(page)
  const nav = page.getByRole('navigation', { name: 'Main' })
  const order = await nav.evaluate((el) => [...el.children].map((c) => (c.querySelector('a') ?? c).textContent))
  expect(order).toEqual(['Products', 'Services', 'Solutions', 'About', 'Book a demo'])
  await nav.getByRole('button', { name: 'Show services' }).click()
  const services = await nav.locator('.drop.is-open li b').allTextContents()
  expect(services).toEqual(['Websites with AI', 'Applications with AI', 'Digital marketing with CMS', 'Process automation', 'Rollout and support'])
  await nav.locator('.drop.is-open').getByText('Websites with AI').click()
  await expect(page).toHaveURL(/\/services\/websites-with-ai$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Websites with AI')
})

test('the sample website changes when asked and answers a visitor', async ({ page }) => {
  await page.goto('/services/websites-with-ai/')
  await page.getByRole('button', { name: 'A college' }).click()
  const site = page.locator('.mini')
  await expect(site).toContainText('Hillside College')
  await page.getByRole('button', { name: 'Make the headline shorter' }).click()
  await expect(site.locator('.mini-title')).toHaveText('Teachers who know your name')
  await page.getByRole('button', { name: 'Show our opening hours' }).click()
  await expect(site).toContainText('Admissions office')
  await page.getByRole('button', { name: 'Is there a hostel?' }).click()
  await expect(site).toContainText('five minutes from the classrooms')
  await expect(page.locator('.builder-team')).toContainText('Added to the applicant’s file')
  await page.getByRole('group', { name: 'Screen size' }).getByRole('button', { name: 'Phone' }).click()
  await expect.poll(async () => (await site.boundingBox())!.width).toBeLessThanOrEqual(351)
})

test('the content desk publishes only after approval', async ({ page }) => {
  await page.goto('/services/digital-marketing-with-cms/')
  await page.getByLabel('Headline').fill('Roofs before rain')
  await page.getByRole('button', { name: 'Email', exact: true }).click()
  await expect(page.locator('.desk-view')).toHaveCount(3)
  await expect(page.locator('.desk-view.is-email')).toContainText('Roofs before rain')
  await page.getByRole('button', { name: 'Approve and publish' }).click()
  await expect(page.locator('.desk-view h3 span').first()).toHaveText('Live')
  await page.getByLabel('Headline').fill('Changed again')
  await expect(page.locator('.desk-view h3 span').first()).toHaveText('Draft')
})

for (const path of ['/services/applications-with-ai/', '/services/rollout-and-support/', '/solutions/digital-marketing/', '/solutions/police-automation/'])
  test(`the sample process on ${path} can be finished`, async ({ page }) => {
    await page.goto(path)
    const next = page.locator('.sim-main > .btn')
    while (await next.count()) {
      const picks = page.locator('.sim .pick')
      for (let i = 0; i < (await picks.count()) && (await next.isDisabled()); i++) await picks.nth(i).click()
      await next.click()
    }
    await expect(page.locator('.sim .score')).toBeVisible()
  })

test('an enquiry names its mistakes, is sent and is confirmed', async ({ page }) => {
  await page.goto('/services/websites-with-ai/')
  await page.getByRole('button', { name: /^Online shop/ }).click()
  await page.getByRole('link', { name: 'Ask for a demo of these' }).click()
  await expect(page.getByLabel('I am interested in')).toHaveValue('Websites with AI')
  await expect(page.getByLabel('What should we show you?')).toHaveValue('I would like to start with: Online shop.')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByLabel('Your name')).toBeFocused()
  await expect(page.locator('.form-error')).toHaveCount(2)
  await page.getByLabel('Your name').fill('Test Visitor')
  await page.getByLabel('Email').fill('visitor@example.com')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByRole('heading', { name: 'Enquiry sent' })).toBeVisible()
})

test('a failed enquiry keeps what was written and offers another way', async ({ page }) => {
  await page.route('**/api/enquiry.php', (route) => route.abort())
  await page.goto('/contact/')
  await page.getByLabel('Your name').fill('Test Visitor')
  await page.getByLabel('Phone or WhatsApp').fill('+91 98765 43210')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.locator('.form-note')).toContainText('was not sent')
  await expect(page.getByLabel('Your name')).toHaveValue('Test Visitor')
})

for (const path of ['/', '/solutions/police-automation/'])
  test(`scrolling puts the logo and the menu on one solid bar: ${path}`, async ({ page }) => {
    await without3D(page)
    await page.goto(path)
    const bar = () => page.locator('.header').evaluate((el) => {
      const s = getComputedStyle(el, '::before')
      return { seen: s.opacity, colour: s.backgroundColor, left: parseFloat(s.left), right: parseFloat(s.right) }
    })
    expect((await bar()).seen).toBe('0')
    // In the middle, over a dark part, and at the very end.
    for (const part of [0.1, 0.5, 1]) {
      await page.evaluate((p) => scrollTo({ top: (document.body.scrollHeight - innerHeight) * p, behavior: 'instant' }), part)
      await expect.poll(async () => (await bar()).seen).toBe('1')
      const { colour, left, right } = await bar()
      expect(colour).toBe('rgb(255, 255, 255)')
      const logo = (await page.locator('.header .logo').boundingBox())!
      expect(logo.x).toBeGreaterThan(left)
      expect(right).toBeGreaterThan(0)
      await expect(page.locator('.header .logo img').first()).toHaveCSS('opacity', '1')
      if (!isPhone(page)) await expect(page.locator('.nav-demo')).toHaveCSS('background-color', 'rgb(11, 20, 48)')
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await expect.poll(async () => (await bar()).seen).toBe('0')
  })
