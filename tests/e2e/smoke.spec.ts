import { test, expect } from '@playwright/test'
import { resetDatabase } from './helpers/db'
import { findUserByEmail, verifyUserEmail } from './helpers/auth'

/**
 * Smoke suite — CL-007 gate from PRD.
 *
 * Current coverage: marketing + signup. Expand iteratively to full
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

test('signup creates an unverified user', async ({ page }) => {
  const email = `smoke-${Date.now()}@test.local`
  const password = 'SmokeTest!234'

  await page.goto('http://app.localhost:3000/signup')
  await page.locator('input[name="email"]').fill(email)
  await page.locator('input[name="password"]').fill(password)
  await page.getByRole('button', { name: 'Criar conta' }).click()

  // Signup sends verification email — no session is established until verified,
  // so we check DB state rather than URL.
  await expect
    .poll(async () => (await findUserByEmail(email))?.email_verified, { timeout: 10_000 })
    .toBe(false)
})

test('verified user can reach onboarding', async ({ page }) => {
  const email = `smoke-verified-${Date.now()}@test.local`
  const password = 'SmokeTest!234'

  // Sign up
  await page.goto('http://app.localhost:3000/signup')
  await page.locator('input[name="email"]').fill(email)
  await page.locator('input[name="password"]').fill(password)
  await page.getByRole('button', { name: 'Criar conta' }).click()

  // Bypass email round-trip
  await expect.poll(async () => !!(await findUserByEmail(email)), { timeout: 10_000 }).toBe(true)
  await verifyUserEmail(email)

  // Log in (login form inputs are controlled, no name attribute)
  await page.goto('http://app.localhost:3000/login')
  await page.locator('input[type="email"]').fill(email)
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()

  await page.waitForURL(/\/onboarding/, { timeout: 15_000 })
  expect(page.url()).toContain('/onboarding')
})
