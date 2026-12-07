import { authModel } from './authModel.js'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '')

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

export async function apiRequest(path, { method = 'GET', body, params } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  const headers = {
    Accept: 'application/json',
    ...authModel.getAuthHeaders(),
  }

  const init = { method, headers }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(url.toString(), init)
  } catch {
    throw new Error('Unable to reach the TeamOS server. Make sure the backend is running on localhost:8080.')
  }

  if (response.status === 204) {
    return null
  }

  let data = null
  const text = await response.text()
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    if (response.status === 401 && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler()
    }
    const message =
      typeof data?.message === 'string' && data.message.trim()
        ? data.message
        : `Request failed (${response.status})`
    const error = new Error(message)
    error.status = response.status
    error.fieldErrors = authModel.extractFieldErrors(data)
    throw error
  }

  return data
}
