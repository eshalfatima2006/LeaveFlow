import type { APIRequestContext } from '@playwright/test'

import {
  expectAdminSaved, openEntitlement, openNewEntitlement, saveAdminForm, signInToAdmin,
} from '../support/admin'
import { BACKEND_URL } from '../support/harness'
import {
  apiDecide, apiSubmit, apiToken, createScenario, expect, readBalance, readRequests, signIn, test,
  type FixtureUser,
} from '../support/test'

const ADMIN_ERRORS = {
  negative: 'Assicurati che questo valore sia maggiore o uguale a 0.',
  empty: 'Questo campo è obbligatorio.',
}

async function submitDays(request: APIRequestContext, user: FixtureUser, start: string, end: string, note: string) {
  const response = await apiSubmit(request, await apiToken(request, user), {
    leave_type: 'vacation', start_date: start, end_date: end, note,
  })
  return response
}

test('TC-UC08-M administrator changes an employee entitlement from 10 to 12 and W1 uses 12', async ({ page, request }) => {
  const { users } = createScenario({
    teams: ['Orchid'],
    users: [
      { key: 'admin', role: 'admin' },
      { key: 'employee', first: 'Elena', role: 'employee', team: 'Orchid', allowance: 10 },
    ],
  })
  await signInToAdmin(page, users.admin)
  await openEntitlement(page, users.employee)
  await page.locator('#id_allowance').fill('12')
  await saveAdminForm(page)
  await expectAdminSaved(page)
  expect(readBalance(users.employee.username)).toEqual({ allowance: 12, used: 0, available: 12 })

  await signIn(page, users.employee)
  await expect(page.locator('.aside-balance strong')).toHaveText('12 / 12')
  const accepted = await submitDays(request, users.employee, '2027-04-05', '2027-04-20', 'UC08-M twelve days')
  expect(accepted.status()).toBe(201)
})

test('TC-UC08-A1 administrator creates a missing entitlement and W1 refuses six days against five', async ({ page, request }) => {
  const { users } = createScenario({
    teams: ['Orchid'],
    users: [
      { key: 'admin', role: 'admin' },
      { key: 'employee', role: 'employee', team: 'Orchid' },
    ],
  })
  await signInToAdmin(page, users.admin)
  await openNewEntitlement(page)
  await page.locator('#id_user').selectOption(String(users.employee.id))
  await page.locator('#id_allowance').fill('5')
  await saveAdminForm(page)
  await expectAdminSaved(page)
  expect(readBalance(users.employee.username)).toEqual({ allowance: 5, used: 0, available: 5 })

  const before = readRequests()
  const refused = await submitDays(request, users.employee, '2027-04-05', '2027-04-12', 'UC08-A1 six days')
  expect(refused.status()).toBe(400)
  const after = await request.get(`${BACKEND_URL}/api/requests/`, {
    headers: { Authorization: `Token ${await apiToken(request, users.employee)}` },
  })
  expect(after.status()).toBe(200)
  expect(await after.json()).toHaveLength(before.length)
})

test('TC-UC08-A2 administrator can reduce entitlement below approved use without warning', async ({ page, request }) => {
  const { users } = createScenario({
    teams: ['Orchid'],
    users: [
      { key: 'admin', role: 'admin' },
      { key: 'employee', role: 'employee', team: 'Orchid', allowance: 10 },
      { key: 'manager', role: 'manager', team: 'Orchid' },
    ],
  })
  const created = await submitDays(request, users.employee, '2027-04-05', '2027-04-07', 'UC08-A2 approved history')
  expect(created.status()).toBe(201)
  const { id } = await created.json()
  const decision = await apiDecide(request, await apiToken(request, users.manager), id, 'approved')
  expect(decision.status()).toBe(200)
  const afterDecision = await request.get(`${BACKEND_URL}/api/dashboard/`, {
    headers: { Authorization: `Token ${await apiToken(request, users.employee)}` },
  })
  expect(afterDecision.status()).toBe(200)
  expect((await afterDecision.json()).balance).toEqual({ allowance: 10, used: 3, available: 7 })

  await signInToAdmin(page, users.admin)
  await openEntitlement(page, users.employee)
  await page.locator('#id_allowance').fill('2')
  await saveAdminForm(page)
  await expectAdminSaved(page)
  expect(readBalance(users.employee.username)).toEqual({ allowance: 2, used: 3, available: -1 })
})

test('TC-UC08-E1 invalid entitlements are rejected, zero is accepted, and errors do not write', async ({ page }) => {
  const { users } = createScenario({
    users: [
      { key: 'admin', role: 'admin' },
      { key: 'employee', role: 'employee', allowance: 10 },
    ],
  })
  await signInToAdmin(page, users.admin)
  await openEntitlement(page, users.employee)
  const original = readBalance(users.employee.username)

  await page.locator('#id_allowance').fill('-1')
  await saveAdminForm(page)
  await expect(page.locator('.errorlist')).toContainText(ADMIN_ERRORS.negative)
  expect(readBalance(users.employee.username)).toEqual(original)

  await page.locator('#id_allowance').fill('')
  await saveAdminForm(page)
  await expect(page.locator('.errorlist')).toContainText(ADMIN_ERRORS.empty)
  expect(readBalance(users.employee.username)).toEqual(original)

  await page.locator('#id_allowance').fill('0')
  await saveAdminForm(page)
  await expectAdminSaved(page)
  expect(readBalance(users.employee.username)).toEqual({ allowance: 0, used: 0, available: 0 })
})

test('TC-UC08-E2 duplicate entitlement is refused and the changelist count is unchanged', async ({ page }) => {
  const { users } = createScenario({
    users: [
      { key: 'admin', role: 'admin' },
      { key: 'employee', role: 'employee', allowance: 10 },
    ],
  })
  await signInToAdmin(page, users.admin)
  await page.goto(`${BACKEND_URL}/admin/leave/leavebalance/`)
  const before = await page.locator('#result_list tbody tr').count()
  await openNewEntitlement(page)
  await page.locator('#id_user').selectOption(String(users.employee.id))
  await page.locator('#id_allowance').fill('9')
  await saveAdminForm(page)
  await expect(page.locator('.errorlist')).toBeVisible()
  await page.goto(`${BACKEND_URL}/admin/leave/leavebalance/`)
  expect(await page.locator('#result_list tbody tr').count()).toBe(before)
})
