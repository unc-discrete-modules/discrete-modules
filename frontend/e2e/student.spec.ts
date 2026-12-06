import { expect, test, type Page } from '@playwright/test'

async function signIn(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Sign in as demo user' }).click()
  await page.getByRole('button', { name: "Let's get started!" }).click()
  await expect(page.getByText('Module 9: Proofs')).toBeVisible()
}

async function openProofs(page: Page) {
  await signIn(page)
  await page.getByRole('link', { name: /Module 9: Proofs/ }).click()
  await expect(
    page.getByRole('heading', { name: 'What a proof looks like' }),
  ).toBeVisible()
}

test('protected lesson returns after sign-in and is inaccessible after sign-out', async ({
  browser,
  page,
}) => {
  const setup = await browser.newPage()
  await openProofs(setup)
  const lessonUrl = setup.url()
  await setup.close()
  await page.goto(lessonUrl)
  await expect(page).toHaveURL(/\/login\?return_to=/)
  await page.getByRole('button', { name: 'Sign in as demo user' }).click()
  await expect(page).toHaveURL(lessonUrl)
  await page.getByRole('button', { name: "Let's get started!" }).click()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.goto(lessonUrl)
  await expect(page).toHaveURL(/\/login/)
  expect((await page.request.get('/api/modules')).status()).toBe(401)
})

test('module order, lesson rendering and navigation', async ({ page }) => {
  await signIn(page)
  const cards = page.locator('a').filter({ hasText: /Module \d+:/ })
  await expect(cards).toHaveCount(12)
  await expect(cards.first()).toContainText('Module 1: Propositional Logic')
  await expect(cards.last()).toContainText('Module 12: Proving Invariants')
  await page.getByRole('link', { name: /Module 9: Proofs/ }).click()
  await expect(
    page.getByRole('heading', { name: 'What a proof looks like' }),
  ).toBeVisible()
  await expect(page.locator('article mjx-container').first()).toBeVisible()
  const navigation = page.getByRole('navigation', { name: 'Lesson navigation' })
  await expect(
    navigation.getByRole('button', { name: 'Previous' }),
  ).toBeDisabled()
  await navigation.getByRole('button', { name: 'Next' }).click()
  await expect(
    page.getByRole('heading', { name: 'Proofs Continued' }),
  ).toBeVisible()
  await navigation.getByRole('button', { name: 'Previous' }).click()
  await expect(
    page.getByRole('heading', { name: 'What a proof looks like' }),
  ).toBeVisible()
  await navigation.getByRole('button', { name: 'Next' }).click()
  await navigation.getByRole('button', { name: 'Take quiz' }).click()
  await expect(page.getByRole('button', { name: 'Submit' })).toBeVisible()
})

test('lesson image and video are configured', async ({ page }) => {
  await page.route('https://www.youtube.com/**', (route) => route.abort())
  await signIn(page)
  await page.getByRole('link', { name: /Module 4: Set Operations/ }).click()
  const image = page.getByAltText('Venn diagram: a is an element of B')
  await expect(image).toBeVisible()
  await expect
    .poll(() =>
      image.evaluate((element: HTMLImageElement) => element.naturalWidth),
    )
    .toBeGreaterThan(0)
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    'https://www.youtube.com/embed/fo_P22I71Zc',
  )
})

test('quiz validates, grades and persists feedback', async ({ page }) => {
  await openProofs(page)
  const navigation = page.getByRole('navigation', { name: 'Lesson navigation' })
  await navigation.getByRole('button', { name: 'Next' }).click()
  await navigation.getByRole('button', { name: 'Take quiz' }).click()
  let submissions = 0
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().includes('/submissions'))
      submissions++
  })
  await page.getByRole('button', { name: 'Submit' }).click()
  await expect(page.getByRole('alert')).toContainText('Answer every question')
  expect(submissions).toBe(0)
  const questions = page.locator('form fieldset fieldset')
  for (const [index, option] of [0, 0, 2, 1].entries()) {
    await questions.nth(index).locator('input[type=radio]').nth(option).check()
  }
  await page.getByLabel('Answer to question 5').fill('wrong answer')
  await page.getByLabel('Answer to question 6').fill('contrapositive')
  await page
    .getByLabel('Answer to question 7')
    .fill('An odd number is twice an integer plus one.')
  await page.getByLabel('Answer to question 8').fill('Take x = 1.')
  const response = page.waitForResponse(
    (response) =>
      response.url().includes('/submissions') &&
      response.request().method() === 'POST',
  )
  await page.getByRole('button', { name: 'Submit' }).click()
  expect((await response).status()).toBe(200)
  await expect(
    page.getByText('Score: 5 of 6 auto-graded questions correct'),
  ).toBeVisible()
  await expect(page.getByText('Incorrect', { exact: true })).toBeVisible()
  await expect(page.getByText('counterexample', { exact: true })).toBeVisible()
  await expect(page.getByText('Model answer').first()).toBeVisible()
  await page.reload()
  await page.getByText(/Past attempts/).click()
  await page
    .getByRole('button', { name: /Review feedback for attempt on/ })
    .first()
    .click()
  await expect(
    page.getByText('Score: 5 of 6 auto-graded questions correct'),
  ).toBeVisible()
  await expect(page.getByText('wrong answer', { exact: true })).toBeVisible()
})
