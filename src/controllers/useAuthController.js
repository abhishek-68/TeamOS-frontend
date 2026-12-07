import { useCallback, useEffect, useState } from 'react'
import { setUnauthorizedHandler } from '../models/apiClient.js'
import { authModel } from '../models/authModel.js'

const SUCCESS_MESSAGES = {
  signup: 'Your account is ready. You’re all set to get started.',
  login: 'Welcome back. You’re now signed in.',
}

export function useAuthController() {
  const [mode, setMode] = useState('login')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [currentUser, setCurrentUser] = useState(() => authModel.getCurrentUser())

  const logout = useCallback((reasonNotice = null) => {
    authModel.logout()
    setCurrentUser(null)
    setFieldErrors({})
    setMode('login')
    setNotice(reasonNotice)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout({ type: 'error', text: 'Your session expired. Please sign in again.' })
    })
    return () => setUnauthorizedHandler(null)
  }, [logout])

  function changeMode(nextMode) {
    setMode(nextMode)
    setNotice(null)
    setFieldErrors({})
  }

  function showNotice(nextNotice) {
    setNotice(nextNotice)
  }

  async function submit(values, { emailIsInvalid, modeOverride = null }) {
    const activeMode = modeOverride ?? mode
    const isSignup = activeMode === 'signup'
    setNotice(null)
    setFieldErrors({})

    const validationErrors = {}
    if (isSignup && !values.name) {
      validationErrors.name = 'Please enter your name.'
    }
    if (!values.email) {
      validationErrors.email = 'Please enter your email address.'
    } else if (emailIsInvalid) {
      validationErrors.email = 'Please enter a valid email address.'
    }
    if (!values.password) {
      validationErrors.password = 'Please enter your password.'
    } else if (isSignup && (values.password.length < 8 || values.password.length > 72)) {
      validationErrors.password = 'Use between 8 and 72 characters.'
    }

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setNotice({ type: 'error', text: 'Please check the highlighted fields.' })
      return false
    }

    setIsSubmitting(true)
    try {
      await (isSignup
        ? authModel.signup({ name: values.name, email: values.email, password: values.password })
        : authModel.login({ email: values.email, password: values.password }))
      setCurrentUser(authModel.getCurrentUser())
      setNotice({ type: 'success', text: SUCCESS_MESSAGES[activeMode] })
      return true
    } catch (error) {
      setFieldErrors(error.fieldErrors ?? {})
      setNotice({ type: 'error', text: error.message })
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    mode,
    isSubmitting,
    notice,
    fieldErrors,
    currentUser,
    isAuthenticated: Boolean(currentUser),
    changeMode,
    showNotice,
    submit,
    logout,
  }
}
