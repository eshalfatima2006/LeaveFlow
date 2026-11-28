// EC-09 / PERF-001: valid W1 submissions (POST /api/requests/), one synthetic employee per VU.
import exec from 'k6/execution'
import { check, sleep } from 'k6'
import http from 'k6/http'
import { Counter, Rate, Trend } from 'k6/metrics'

const base = __ENV.SQE_K6_URL
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base ?? '')) {
  throw new Error('Use the SQE runner and its disposable loopback backend.')
}
const vus = Number(__ENV.SQE_K6_VUS)
if (![1, 5].includes(vus)) throw new Error('Expected a workload of 1 or 5 VUs.')
const users = JSON.parse(__ENV.SQE_K6_USERS ?? '[]')
if (users.length < vus) throw new Error('One synthetic employee is required per VU.')

const created = new Counter('submit_created')
const latency = new Trend('submit_latency', true)
const unexpected = new Rate('submit_unexpected')

export const options = {
  scenarios: { submit: { executor: 'constant-vus', vus, duration: '70s', gracefulStop: '5s' } },
  thresholds: { submit_latency: ['p(95)<=500'], submit_unexpected: ['rate<0.01'] },
  summaryTrendStats: ['avg', 'med', 'max', 'p(95)'],
}

export function setup() {
  return users.slice(0, vus).map(user => {
    const response = http.post(`${base}/api/auth/login/`, JSON.stringify(user),
      { headers: { 'Content-Type': 'application/json' } })
    if (response.status !== 200) throw new Error('Disposable fixture login failed.')
    return { headers: { Authorization: `Token ${response.json('token')}`, 'Content-Type': 'application/json' } }
  })
}

// The n-th working day from Monday 3 January 2028, so every iteration of a VU asks for a new, non-overlapping day.
function workingDay(n) {
  const day = new Date(Date.UTC(2028, 0, 3 + Math.floor(n / 5) * 7 + (n % 5)))
  return day.toISOString().slice(0, 10)
}

export default function (sessions) {
  const params = sessions[exec.vu.idInTest - 1]
  const date = workingDay(exec.vu.iterationInScenario)
  const response = http.post(`${base}/api/requests/`, JSON.stringify({
    leave_type: 'vacation', start_date: date, end_date: date, note: 'Synthetic load',
  }), params)
  let body
  if (response.status === 201) {
    try {
      body = response.json()
    } catch {
      body = null
    }
  }
  const success = check(response, {
    '201 pending request for the requested day': () => response.status === 201 && body
      && body.status === 'pending' && body.start_date === date && body.business_days === 1,
  })
  if (success) created.add(1)
  latency.add(response.timings.duration)
  unexpected.add(!success)
  sleep(0.2)
}
