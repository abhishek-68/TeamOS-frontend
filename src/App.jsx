import { Navigate, Route, Routes } from './router.jsx'
import { useNavigate } from './routerContext.js'
import { useAuthController } from './controllers/useAuthController.js'
import AuthView from './views/AuthView.jsx'
import HomeView from './views/HomeView.jsx'
import WorkspaceShellView from './views/WorkspaceShellView.jsx'

function AuthRoute({ mode, authController }) {
  const navigate = useNavigate()

  if (authController.isAuthenticated) {
    return <Navigate to="/app/projects" replace />
  }

  return (
    <AuthView
      mode={mode}
      isSubmitting={authController.isSubmitting}
      notice={authController.notice}
      fieldErrors={authController.fieldErrors}
      isAuthenticated={authController.isAuthenticated}
      onChangeMode={(nextMode) => {
        authController.changeMode(nextMode)
        if (nextMode === 'signup') navigate('/signup')
        else if (nextMode === 'forgot') navigate('/forgot-password')
        else if (nextMode === 'reset') navigate('/reset-password')
        else navigate('/login')
      }}
      onShowNotice={authController.showNotice}
      onSubmit={async (values, options) => {
        const ok = await authController.submit(values, options)
        if (ok) {
          navigate('/app/projects', { replace: true })
        }
        return ok
      }}
      onRequestReset={authController.requestPasswordReset}
      onConfirmReset={async (payload) => {
        const ok = await authController.confirmPasswordReset(payload)
        if (ok) {
          navigate('/login', { replace: true })
        }
        return ok
      }}
      onBackHome={() => authController.showNotice(null)}
    />
  )
}

export default function App() {
  const authController = useAuthController()
  const navigate = useNavigate()

  function handleLogout(reasonNotice = null) {
    authController.logout(reasonNotice)
    navigate(reasonNotice ? '/login' : '/', { replace: true })
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <HomeView
            isAuthenticated={authController.isAuthenticated}
            onLogout={handleLogout}
          />
        }
      />
      <Route
        path="/login"
        element={<AuthRoute mode="login" authController={authController} />}
      />
      <Route
        path="/signup"
        element={<AuthRoute mode="signup" authController={authController} />}
      />
      <Route
        path="/forgot-password"
        element={<AuthRoute mode="forgot" authController={authController} />}
      />
      <Route
        path="/reset-password"
        element={<AuthRoute mode="reset" authController={authController} />}
      />
      <Route path="/app" element={<Navigate to="/app/projects" replace />} />
      <Route
        path="/app/:section"
        element={
          authController.isAuthenticated ? (
            <WorkspaceShellView
              currentUser={authController.currentUser}
              onLogout={handleLogout}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="*"
        element={
          <Navigate
            to={authController.isAuthenticated ? '/app/projects' : '/'}
            replace
          />
        }
      />
    </Routes>
  )
}
