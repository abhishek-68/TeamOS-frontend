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
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR TEAM, IN SYNC</span>
          <h1>Make great work<br />happen <span>together.</span></h1>
          <p>One calm, connected place for your team to focus, collaborate, and move forward.</p>
        </div>
        <div className="quote-card">
          <div className="quote-stars" aria-label="5 out of 5 stars">★★★★★</div>
          <p>“Finally, a workspace that makes our whole team feel a little more in sync.”</p>
          <div className="quote-author">
            <span className="avatar">JD</span>
            <span><strong>Jamie Davis</strong><small>Product lead at Northstar</small></span>
          </div>
        </div>
      </div>
      <div className="welcome-footer">
        <span>© 2025 TeamOS</span>
        <span className="footer-note"><span className="status-dot" /> Built for teams that care</span>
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
  onShowNotice,
  onSubmit,
  onBackHome,
}) {
  const isSignup = mode === 'signup'

  function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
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

  return (
    <section className="form-panel" aria-label={isSignup ? 'Create your account' : 'Sign in'}>
      <div className="mobile-brand">
        <Brand onBackHome={onBackHome} />
        <Link className="back-home-btn mobile" to="/" onClick={() => onBackHome?.()}>
          ← Home
        </Link>
      </div>
      <div className="form-wrap">
        <div className="form-heading">
          <span className="form-kicker">{isSignup ? 'GET STARTED FOR FREE' : 'WELCOME BACK'}</span>
          <h2>{isSignup ? 'Create your account' : 'Sign in to TeamOS'}</h2>
          <p>{isSignup ? 'Bring your team together and do your best work.' : 'Pick up right where your team left off.'}</p>
        </div>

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
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => onShowNotice({
                      type: 'error',
                      text: 'Password reset is not available yet. Please contact your administrator.',
                    })}
                  >
                    Forgot password?
                  </button>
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
                ? <><span className="spinner" aria-hidden="true" />{isSignup ? 'Creating your account…' : 'Signing you in…'}</>
                : <>{isSignup ? 'Create your free account' : 'Sign in'}<span aria-hidden="true">→</span></>}
            </button>
            <div className="form-divider"><span /> <small>YOUR WORKSPACE, YOUR WAY</small> <span /></div>
            <p className="switch-prompt">
              {isSignup ? 'Already have an account?' : 'New to TeamOS?'}
              <button type="button" className="text-button" onClick={() => onChangeMode(isSignup ? 'login' : 'signup')}>
                {isSignup ? 'Sign in' : 'Create an account'}
              </button>
            </p>
          </form>
        )}

        <p className="secure-note"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2.75" y="7" width="10.5" height="7" rx="1.5" /><path d="M5 7V5a3 3 0 0 1 6 0v2" /></svg>Your information is encrypted and secure</p>
      </div>
      <div className="form-footer"><span>Need a hand?</span> <a href="mailto:support@teamos.app">Contact support</a><span className="footer-separator">·</span><a href="#help">Help center</a></div>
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
