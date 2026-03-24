import { useState, useEffect } from 'react'
import { MOCK_DATA } from '../data/mockData.js'

/**
 * Fetches dashboard data for a given organization.
 *
 * Mock implementation: simulates an async fetch with a configurable delay.
 *
 * Production implementation (ServiceNow Scripted REST):
 *   const controller = new AbortController()
 *   const res = await fetch(
 *     `/api/x_secops/portal/dashboard/${orgId}`,
 *     { headers: { 'X-UserToken': getSessionToken() }, signal: controller.signal }
 *   )
 *   // cleanup: return () => controller.abort()
 *
 * NOTE: The `cancelled` flag here is the setTimeout equivalent of AbortController.
 * When replacing this mock with a real fetch(), switch `cancelled = true` for
 * `controller.abort()` and pass `signal: controller.signal` to fetch. This
 * prevents setting state on unmounted components and avoids duplicate requests
 * on React StrictMode double-invocation.
 *
 * @param {{ simulateError?: boolean, delayMs?: number }} options
 * @returns {{ data: import('../data/mockData').DashboardData|null, loading: boolean, error: ErrorShape|null, refresh: () => void }}
 */

/**
 * @typedef {Object} ErrorShape
 * @property {string} code       - Machine-readable error code (e.g. 'NETWORK_ERROR', 'AUTH_FAILED', 'NOT_FOUND')
 * @property {string} message    - Human-readable message for display
 * @property {boolean} retryable - Whether showing a Retry button makes sense
 */

export function useDashboardData({ simulateError = false, delayMs = 1500 } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  /** @type {[ErrorShape|null, Function]} */
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const timer = setTimeout(() => {
      if (cancelled) return
      if (simulateError) {
        setError({
          code: 'NETWORK_ERROR',
          message: 'Unable to connect to the data service. Please try again or contact support.',
          retryable: true,
        })
        setLoading(false)
        return
      }
      setData(MOCK_DATA)
      setLoading(false)
    }, delayMs)

    // NOTE: For a real fetch, replace this with controller.abort()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [refreshKey, simulateError, delayMs])

  const refresh = () => setRefreshKey(k => k + 1)

  return { data, loading, error, refresh }
}
