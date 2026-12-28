const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '')
const TOKEN_KEY = 'teamos.accessToken'
const TOKEN_TYPE_KEY = 'teamos.tokenType'

function extractFieldErrors(data) {
  const fieldErrors = {}
  const candidates = [data?.fieldErrors, data?.errors, data?.details]

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        const field = item?.field ?? item?.name
        const message = item?.message ?? item?.defaultMessage
        if (typeof field === 'string' && typeof message === 'string') {
          fieldErrors[field] = message
        }
      }
    } else if (candidate && typeof candidate === 'object') {
      for (const [field, value] of Object.entries(candidate)) {
        const message = typeof value === 'string' ? value : value?.message
        if (typeof message === 'string') {
          fieldErrors[field] = message
        }
      }
    }
  }

  return fieldErrors
}

function errorMessage(status, data) {
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message
  }
  if (status === 400) return 'Some of the information looks incorrect. Please review the highlighted fields.'
  if (status === 401) return 'That email and password combination isn’t valid. Please try again.'
  if (status === 403) return 'You do not have permission to perform that action.'
  if (status === 404) return 'The requested item could not be found.'
  if (status === 409) return 'An account with this email already exists. Try signing in instead.'
  return 'We couldn’t complete your request. Please try again in a moment.'
}

function decodeJwtPayload(token) {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const json = atob(padded)
    return JSON.parse(json)
  } catch {
    return null
  }
}

async function postAuthJson(endpoint, payload) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error('Unable to connect to TeamOS. Check your connection and try again.')
  }

  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const error = new Error(errorMessage(response.status, data))
    error.status = response.status
    error.fieldErrors = extractFieldErrors(data)
    throw error
  }

  return data
}

async function submitAuth(endpoint, payload) {
  const data = await postAuthJson(endpoint, payload)

  if (
    typeof data?.accessToken !== 'string' ||
    !data.accessToken ||
    typeof data?.tokenType !== 'string' ||
    typeof data?.expiresIn !== 'number'
  ) {
    throw new Error('TeamOS returned an unexpected sign-in response. Please try again.')
  }

  localStorage.setItem(TOKEN_KEY, data.accessToken)
  localStorage.setItem(TOKEN_TYPE_KEY, data.tokenType)
  return data
}

export const authModel = {
  signup(payload) {
    return submitAuth('signup', payload)
  },

  login(payload) {
    return submitAuth('login', payload)
  },

  forgotPassword(email) {
    return postAuthJson('forgot-password', { email })
  },

  resetPassword(payload) {
    return postAuthJson('reset-password', payload)
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(TOKEN_TYPE_KEY)
  },

  getToken() {
    const accessToken = localStorage.getItem(TOKEN_KEY)
    if (!accessToken) return null
    const payload = decodeJwtPayload(accessToken)
    if (payload?.exp && payload.exp * 1000 <= Date.now()) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(TOKEN_TYPE_KEY)
      return null
    }
    return accessToken
  },

  getCurrentUser() {
    const token = this.getToken()
    if (!token) return null
    const payload = decodeJwtPayload(token)
    if (!payload) return null
    return {
      email: typeof payload.sub === 'string' ? payload.sub : '',
      name: typeof payload.name === 'string' && payload.name.trim() ? payload.name : payload.sub || 'Team Member',
    }
  },

  getAuthHeaders() {
    const accessToken = this.getToken()
    const tokenType = localStorage.getItem(TOKEN_TYPE_KEY) || 'Bearer'
    return accessToken ? { Authorization: `${tokenType} ${accessToken}` } : {}
  },

  extractFieldErrors,
}
