import { test, expect } from '@playwright/test'
import { resetDatabase } from './helpers/db'

/**
 * Smoke suite — CL-007 gate from PRD.
 *
 * Current coverage: signup boot + marketing load. Expand iteratively to full
 * signup → onboarding → vehicle → storefront → lead → payment flow.
 */

test.beforeAll(async () => {
  await resetDatabase()
})

test('marketing homepage loads', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.ok()).toBeTruthy()
  await expect(page).toHaveTitle(/controle/i)
})

test('signup creates user and redirects to onboarding', async ({ page }) => {
  const email = `smoke-${Date.now()}@test.local`
  const password = 'SmokeTest!234'

  await page.goto('http://app.localhost:3000/signup')

  await page.getByLabel(/e-?mail/i).fill(email)
  await page.locator('input[name="password"]').fill(password)

  await page.getByRole('button', { name: /criar conta|cadastrar|sign ?up/i }).click()

  await page.waitForURL(/\/onboarding/, { timeout: 15_000 })
  expect(page.url()).toContain('/onboarding')
})
