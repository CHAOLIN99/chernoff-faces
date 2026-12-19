import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/** Collects page errors and any request that leaves the local preview server. */
function watch(page: Page) {
  const problems: string[] = []
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()))
  page.on('request', (r) => {
    const url = new URL(r.url())
    if (!['127.0.0.1', 'localhost'].includes(url.hostname) && url.protocol.startsWith('http')) {
      problems.push(`external request: ${r.url()}`)
    }
  })
  return problems
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`${colorScheme}: renders with no errors and no serious a11y issues`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    const problems = watch(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('.gallery-face').first()).toBeVisible()

    const { violations } = await new AxeBuilder({ page }).analyze()
    const serious = violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
    expect(serious).toEqual([])
    expect(problems).toEqual([])
  })
}

test('dark: pupils stay dark on the white of the eye', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('.hero .face-pupil').first()).toHaveCSS('fill', 'rgb(29, 27, 47)')
})

test('link preview: the image named in og:image is in the build', async ({ page, request }) => {
  await page.goto('/')
  const image = await page.locator('meta[property="og:image"]').getAttribute('content')
  const response = await request.get(`/${image?.split('/').pop()}`)
  expect(response.headers()['content-type']).toBe('image/png')
})

test('spot the odd face: a pick gives feedback and the game reaches results', async ({ page }) => {
  await page.goto('/')
  for (let round = 0; round < 10; round++) {
    await page.getByRole('button', { name: /^Face 1(,|$)/ }).click()
    await expect(page.getByRole('status')).toContainText('The odd face had a different')
    await page.getByRole('button', { name: /Next round|See results/ }).click()
  }
  await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible()
  await expect(page.locator('.results .bars li').first()).toBeVisible()
})

test('read the face: options are answerable', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Read the face' }).click()
  await page.getByRole('button', { name: /^Option A/ }).click()
  await expect(page.getByRole('status')).toBeVisible()
})

test('explorer: uploading a CSV redraws the faces', async ({ page }) => {
  await page.goto('/')
  await page.locator('input[type=file]').setInputFiles({
    name: 'mine.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('Date,Category,Amount\n1/2/2025,Tea,3\n1/3/2025,Tea,6\n1/3/2025,Bus,2\n'),
  })
  await expect(page.getByText('mine.csv')).toBeVisible()
  await expect(page.locator('.gallery-face')).toHaveCount(2)

  await page.locator('input[type=file]').setInputFiles({
    name: 'bad.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('when,what\n1,2\n'),
  })
  await expect(page.getByRole('alert')).toContainText('Date, Category and Amount')
})
