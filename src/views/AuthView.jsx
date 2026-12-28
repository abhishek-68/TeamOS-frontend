import { useState } from 'react'
import { Link } from '../router.jsx'
import BrandMark from './BrandMark.jsx'
import './AuthView.css'

function Brand({ onBackHome }) {
  return (
    <Link
      className="brand"
      to="/"
      aria-label="TeamOS home"
      onClick={() => onBackHome?.()}
    >
      <BrandMark className="brand-mark" />
      <span>team<span className="brand-accent">OS</span></span>
    </Link>
  )
}

function FieldIcon({ type }) {
  if (type === 'email') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2.5" y="4" width="15" height="12" rx="2.5" />
        <path d="m3.5 5.5 6.5 5 6.5-5" />
      </svg>
    )
  }

  if (type === 'lock') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="3.5" y="8.5" width="13" height="9" rx="2" />
        <path d="M6.5 8.5V6a3.5 3.5 0 0 1 7 0v2.5M10 12v2" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="6.25" r="3" />
      <path d="M4.5 17v-1.25a5.5 5.5 0 0 1 11 0V17h-11Z" />
    </svg>
  )
}

function WelcomePanel({ onBackHome }) {
  return (
    <section className="welcome-panel" aria-label="Welcome to TeamOS">
      <div className="welcome-content">
        <div className="welcome-topbar">
          <Brand onBackHome={onBackHome} />
          <Link className="back-home-btn" to="/" onClick={() => onBackHome?.()}>
            ← Home
          </Link>
        </div>
        <div className="welcome-copy">
          <h1>One workspace for<br />your whole <span>team.</span></h1>
          <p>Projects, tasks, chat, meetings, documents, and TeamPilot AI in one place.</p>
        </div>
      </div>
      <div className="welcome-footer">
        <span>© {new Date().getFullYear()} TeamOS</span>
      </div>
      <div className="decorative-orb orb-one" />
      <div className="decorative-orb orb-two" />
    </section>
  )
}

function AuthForm({
  mode,
  isSubmitting,
  notice,
  fieldErrors,
  isAuthenticated,
  onChangeMode,
  onSubmit,
  onRequestReset,
  onConfirmReset,
  onBackHome,
}) {
  const isSignup = mode === 'signup'
  const isForgot = mode === 'forgot'
  const isReset = mode === 'reset'
  const [resetToken, setResetToken] = useState(
    () => new URLSearchParams(window.location.search).get('token') ?? '',
  )

  function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    if (isForgot) {
      const emailInput = form.elements.namedItem('email')
      const email = String(formData.get('email') ?? '').trim()
      onRequestReset(email, { emailIsInvalid: emailInput.validity.typeMismatch })
        .then((success) => {
          if (success) form.reset()
        })
      return
    }

    if (isReset) {
      const tokenValue = String(formData.get('token') ?? resetToken).trim()
      const newPassword = String(formData.get('newPassword') ?? '')
      const confirmPassword = String(formData.get('confirmPassword') ?? '')
      onConfirmReset({ token: tokenValue, newPassword, confirmPassword })
        .then((success) => {
          if (success) {
            form.reset()
            setResetToken('')
          }
        })
      return
    }

    const emailInput = form.elements.namedItem('email')
    const values = {
      name: String(formData.get('name') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      password: String(formData.get('password') ?? ''),
    }

    onSubmit(values, { emailIsInvalid: emailInput.validity.typeMismatch, modeOverride: mode })
      .then((success) => {
        if (success) form.reset()
      })
  }

  const kicker = isForgot
    ? 'PASSWORD RECOVERY'
    : isReset
      ? 'NEW PASSWORD'
      : isSignup
        ? 'GET STARTED'
        : 'WELCOME BACK'

  const headingTitle = isForgot
    ? 'Forgot your password?'
    : isReset
      ? 'Set a new password'
      : isSignup
        ? 'Create your account'
        : 'Sign in to TeamOS'

  const headingSubtitle = isForgot
    ? 'Enter your email to receive a reset link.'
    : isReset
      ? 'Enter your reset token and choose a new password.'
      : isSignup
        ? 'Set up your TeamOS account.'
        : 'Sign in to your workspace.'

  return (
    <section className="form-panel" aria-label={headingTitle}>
      <div className="mobile-brand">
        <Brand onBackHome={onBackHome} />
        <Link className="back-home-btn mobile" to="/" onClick={() => onBackHome?.()}>
          ← Home
        </Link>
      </div>
      <div className="form-wrap">
        <div className="form-heading">
          <span className="form-kicker">{kicker}</span>
          <h2>{headingTitle}</h2>
          <p>{headingSubtitle}</p>
        </div>

        {!isForgot && !isReset && (
          <div className="auth-tabs" role="tablist" aria-label="Account action">
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              className={isSignup ? 'auth-tab active' : 'auth-tab'}
              onClick={() => onChangeMode('signup')}
            >
              Create account
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              className={!isSignup ? 'auth-tab active' : 'auth-tab'}
              onClick={() => onChangeMode('login')}
            >
              Sign in
            </button>
          </div>
        )}

        {notice && (
          <div className={`form-notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
            <span className="notice-icon" aria-hidden="true">{notice.type === 'success' ? '✓' : '!'}</span>
            <span>{notice.text}</span>
          </div>
        )}

        {isAuthenticated && notice?.type === 'success' ? (
          <div className="signed-in-card">
            <span className="signed-in-check">✓</span>
            <strong>You’re connected</strong>
            <span>Your sign-in is securely saved on this device.</span>
            <button type="button" className="text-button" onClick={() => onChangeMode('login')}>
              Continue to sign in
            </button>
          </div>
        ) : isForgot ? (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="email">Work email</label>
              <div className={`input-shell ${fieldErrors.email ? 'has-error' : ''}`}>
                <FieldIcon type="email" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  required
                />
              </div>
              {fieldErrors.email && <span className="field-error" id="email-error">{fieldErrors.email}</span>}
            </div>

            <button className="submit-button" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? <><span className="spinner" aria-hidden="true" />Sending…</>
                : <>Send reset link<span aria-hidden="true">→</span></>}
            </button>
            <p className="switch-prompt" style={{ marginTop: 4 }}>
              <Link className="text-button" to="/login" onClick={() => onChangeMode('login')}>
                Back to sign in
              </Link>
            </p>
          </form>
        ) : isReset ? (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="token">Reset token</label>
              <div className={`input-shell ${fieldErrors.token ? 'has-error' : ''}`}>
                <FieldIcon type="lock" />
                <input
                  id="token"
                  name="token"
                  type="text"
                  placeholder="Paste the token from your reset link"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.token)}
                  required
                />
              </div>
              {fieldErrors.token && <span className="field-error">{fieldErrors.token}</span>}
            </div>

            <div className="field-group">
              <label htmlFor="newPassword">New password</label>
              <div className={`input-shell ${fieldErrors.newPassword ? 'has-error' : ''}`}>
                <FieldIcon type="lock" />
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  aria-invalid={Boolean(fieldErrors.newPassword)}
                  required
                />
              </div>
              {fieldErrors.newPassword
                ? <span className="field-error">{fieldErrors.newPassword}</span>
                : <span className="field-hint">Use 8–72 characters.</span>}
            </div>

            <div className="field-group">
              <label htmlFor="confirmPassword">Confirm new password</label>
              <div className={`input-shell ${fieldErrors.confirmPassword ? 'has-error' : ''}`}>
                <FieldIcon type="lock" />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Re-enter your new password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  required
                />
              </div>
              {fieldErrors.confirmPassword && <span className="field-error">{fieldErrors.confirmPassword}</span>}
            </div>

            <button className="submit-button" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? <><span className="spinner" aria-hidden="true" />Updating password…</>
                : <>Reset password<span aria-hidden="true">→</span></>}
            </button>
            <p className="switch-prompt" style={{ marginTop: 4 }}>
              <Link className="text-button" to="/login" onClick={() => onChangeMode('login')}>
                Back to sign in
              </Link>
            </p>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignup && (
              <div className="field-group">
                <label htmlFor="name">Your name</label>
                <div className={`input-shell ${fieldErrors.name ? 'has-error' : ''}`}>
                  <FieldIcon type="user" />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="e.g. Alex Morgan"
                    autoComplete="name"
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                    required
                  />
                </div>
                {fieldErrors.name && <span className="field-error" id="name-error">{fieldErrors.name}</span>}
              </div>
            )}

            <div className="field-group">
              <label htmlFor="email">Work email</label>
              <div className={`input-shell ${fieldErrors.email ? 'has-error' : ''}`}>
                <FieldIcon type="email" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  required
                />
              </div>
              {fieldErrors.email && <span className="field-error" id="email-error">{fieldErrors.email}</span>}
            </div>

            <div className="field-group">
              <div className="label-row">
                <label htmlFor="password">Password</label>
                {!isSignup && (
                  <Link
                    className="text-button"
                    to="/forgot-password"
                    onClick={() => onChangeMode('forgot')}
                  >
                    Forgot password?
                  </Link>
                )}
              </div>
              <div className={`input-shell ${fieldErrors.password ? 'has-error' : ''}`}>
                <FieldIcon type="lock" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  minLength={isSignup ? 8 : undefined}
                  maxLength={isSignup ? 72 : undefined}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'password-error' : isSignup ? 'password-hint' : undefined}
                  required
                />
              </div>
              {fieldErrors.password
                ? <span className="field-error" id="password-error">{fieldErrors.password}</span>
                : isSignup && <span className="field-hint" id="password-hint">Use 8–72 characters.</span>}
            </div>

            <button className="submit-button" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? <><span className="spinner" aria-hidden="true" />{isSignup ? 'Creating account…' : 'Signing in…'}</>
                : <>{isSignup ? 'Create account' : 'Sign in'}<span aria-hidden="true">→</span></>}
            </button>
            <p className="switch-prompt" style={{ marginTop: 4 }}>
              {isSignup ? 'Already have an account?' : 'New to TeamOS?'}
              <button type="button" className="text-button" onClick={() => onChangeMode(isSignup ? 'login' : 'signup')}>
                {isSignup ? 'Sign in' : 'Create an account'}
              </button>
            </p>
          </form>
        )}
      </div>
      <div className="form-footer" />
    </section>
  )
}

export default function AuthView(props) {
  return (
    <main className="auth-page">
      <WelcomePanel onBackHome={props.onBackHome} />
      <AuthForm {...props} />
    </main>
  )
}
