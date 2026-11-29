import type { APIRequestContext, Browser, Page } from '@playwright/test'

import { NOTIFICATIONS_URL, fixture } from '../support/harness'
import { apiDecide, apiSubmit, apiToken, createScenario, expect, openRequests, readRequest, readRequests, rowByNote, signIn, test, waitForApi } from '../support/test'

async function notificationPanel(page: Page, title: string) {
  await expect.poll(() => page.locator('.notification-trigger span').count(), { timeout: 15_000 }).toBe(1)
  await page.locator('.notification-trigger').click()
  await expect(page.locator('.notification-panel')).toContainText(title)
}

async function freshNotificationPage(browser: Browser, user: { id: number; username: string; password: string; display_name: string }) {
  const context = await browser.newContext()
  // This context is created directly from the browser fixture, so it does not
  // inherit the shared page fixture's English-locale init script.
  await context.addInitScript(() => window.localStorage.setItem('leaveflow_locale', 'en'))
  const page = await context.newPage()
  const stream = page.waitForRequest(request => request.url() === `${NOTIFICATIONS_URL}/events`)
  await signIn(page, user)
  await stream
  return { context, page }
}

function scenario() {
  return createScenario({
    teams: ['Orchid', 'Willow'],
    users: [
      { key: 'employee', first: 'Elena', role: 'employee', team: 'Orchid', allowance: 10 },
      { key: 'manager', first: 'Robin', role: 'manager', team: 'Orchid' },
      { key: 'outsider', first: 'Uma', role: 'manager', team: 'Willow' },
      { key: 'admin', first: 'Ada', role: 'admin' },
    ],
  })
}

async function requestFrom(request: APIRequestContext, employee: any, note: string) {
  const response = await apiSubmit(request, await apiToken(request, employee), {
    leave_type: 'vacation', start_date: '2027-04-05', end_date: '2027-04-05', note,
  })
  expect(response.status()).toBe(201)
  return (await response.json()).id as number
}

test('TC-UC07-M employee receives a live approval alert, acknowledgement and one feed item', async ({ browser, request }) => {
  const { users } = scenario()
  const employee = await freshNotificationPage(browser, users.employee)
  try {
    const id = await requestFrom(request, users.employee, 'UC07-M live approval')
    expect((await apiDecide(request, await apiToken(request, users.manager), id, 'approved')).status()).toBe(200)
    await notificationPanel(employee.page, 'Request approved')
    await expect.poll(() => fixture<any>('notification-state', { id }), { timeout: 15_000 }).toMatchObject({ unacknowledged: 0 })
    const state = fixture<any>('notification-state', { id })
    // The request creates a requested event and the manager decision creates
    // an approved event; only the latter is delivered to this employee.
    expect(state.events.map((event: any) => event.type)).toEqual([
      'leave.requested',
      'leave.approved',
    ])
    expect(readRequest(id)).toMatchObject({ id, status: 'approved', decided_by: 'manager' })
  } finally {
    await employee.context.close()
  }
})

test('TC-UC07-A1 managers and admins receive a request alert while outsiders and requester do not', async ({ browser, request }) => {
  const { users } = scenario()
  const pages = await Promise.all([
    freshNotificationPage(browser, users.manager),
    freshNotificationPage(browser, users.admin),
    freshNotificationPage(browser, users.outsider),
    freshNotificationPage(browser, users.employee),
  ])
  try {
    const id = await requestFrom(request, users.employee, 'UC07-A1 recipient targeting')
    await notificationPanel(pages[0].page, 'New request to review')
    await notificationPanel(pages[1].page, 'New request to review')
    await expect(pages[2].page.locator('.notification-trigger span')).toHaveCount(0)
    await expect(pages[3].page.locator('.notification-trigger span')).toHaveCount(0)
    expect(fixture<any>('notification-state', { id }).events[0].recipients).toEqual(
      expect.arrayContaining([users.manager.id, users.admin.id]),
    )
    expect(fixture<any>('notification-state', { id }).events[0].recipients).not.toContain(users.outsider.id)
    expect(readRequests()).toHaveLength(1)
  } finally {
    await Promise.all(pages.map(({ context }) => context.close()))
  }
})

test('TC-UC07-A2 an offline employee sees the stored decision alert after signing in', async ({ browser, request }) => {
  const { users } = scenario()
  const id = await requestFrom(request, users.employee, 'UC07-A2 offline recipient')
  expect((await apiDecide(request, await apiToken(request, users.manager), id, 'approved')).status()).toBe(200)
  await expect.poll(() => fixture<any>('notification-state', { id }).unacknowledged, { timeout: 15_000 }).toBe(0)
  const employee = await freshNotificationPage(browser, users.employee)
  try {
    await notificationPanel(employee.page, 'Request approved')
    expect(readRequest(id)).toMatchObject({ status: 'approved' })
  } finally {
    await employee.context.close()
  }
})

test('TC-UC07-E1 unavailable gateway shows the message while leave operations still work', async ({ page, request }) => {
  const { users } = scenario()
  await page.route(`${NOTIFICATIONS_URL}/notifications`, route => route.abort())
  await page.route(`${NOTIFICATIONS_URL}/events`, route => route.abort())
  await signIn(page, users.employee)
  await page.locator('.notification-trigger').click()
  await expect(page.locator('.notification-panel')).toContainText('The notification service is unavailable.')
  const response = await apiSubmit(request, await apiToken(request, users.employee), {
    leave_type: 'vacation', start_date: '2027-04-05', end_date: '2027-04-05', note: 'UC07-E1 core operation',
  })
  expect(response.status()).toBe(201)
  expect(readRequests()).toHaveLength(1)
})

test('TC-UC07-E2 publication failure preserves the decision and creates no feed item', async ({ page, request }) => {
  const { users } = scenario()
  const id = await requestFrom(request, users.employee, 'UC07-E2 publish failure')
  await signIn(page, users.manager)
  await openRequests(page)
  const decision = waitForApi(page, 'POST', new RegExp(`/api/requests/${id}/decision/$`))
  fixture('notification-fault')
  await rowByNote(page, 'UC07-E2 publish failure').getByRole('button', { name: 'Approve' }).click()
  expect((await decision).status()).toBe(200)
  await expect(rowByNote(page, 'UC07-E2 publish failure').locator('.status')).toHaveText('Approved')
  expect(readRequest(id)).toMatchObject({ status: 'approved', decided_by: 'manager' })
  const state = fixture<any>('notification-state', { id })
  // Submission occurred before the controlled fault, so its requested event
  // remains. The failed approval must not add a second feed event.
  expect(state.events.map((event: any) => event.type)).toEqual(['leave.requested'])
  expect(state.publish_errors).toBeGreaterThanOrEqual(1)
})

test('SUP-UC07-01 duplicate delivery leaves one rendered feed item', async ({ browser, request }) => {
  const { users } = scenario()
  const employee = await freshNotificationPage(browser, users.employee)
  try {
    const id = await requestFrom(request, users.employee, 'SUP-UC07-01 duplicate delivery')
    expect((await apiDecide(request, await apiToken(request, users.manager), id, 'approved')).status()).toBe(200)
    await notificationPanel(employee.page, 'Request approved')
    fixture('notification-replay', { id })
    await expect.poll(() => fixture<any>('notification-state', { id }).unacknowledged, { timeout: 15_000 }).toBe(0)
    expect(employee.page.locator('.notification-list article')).toHaveCount(1)
  } finally {
    await employee.context.close()
  }
})
