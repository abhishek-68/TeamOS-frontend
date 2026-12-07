import { Children, isValidElement, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { RouteParamsContext, RouterContext } from './routerContext.js'

function normalizePath(path) {
  if (!path || path === '/') return '/'
  const withoutHash = path.split('#')[0].split('?')[0]
  return withoutHash.length > 1 ? withoutHash.replace(/\/+$/, '') : '/'
}

function matchRoute(pattern, pathname) {
  if (pattern === '*') {
    return {}
  }

  const normalizedPattern = normalizePath(pattern)
  const normalizedPath = normalizePath(pathname)

  if (normalizedPattern === normalizedPath) {
    return {}
  }

  const patternParts = normalizedPattern.split('/').filter(Boolean)
  const pathParts = normalizedPath.split('/').filter(Boolean)
  if (patternParts.length !== pathParts.length) {
    return null
  }

  const params = {}
  for (let i = 0; i < patternParts.length; i += 1) {
    const seg = patternParts[i]
    const actual = pathParts[i]
    if (seg.startsWith(':')) {
      params[seg.slice(1)] = decodeURIComponent(actual)
    } else if (seg !== actual) {
      return null
    }
  }
  return params
}

function commitHistoryNavigation(to, replace = false) {
  const target = to || '/'
  if (replace) {
    window.history.replaceState(null, '', target)
  } else {
    window.history.pushState(null, '', target)
  }
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function BrowserRouter({ children }) {
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname))

  useEffect(() => {
    function handlePopState() {
      setPathname(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to, options = {}) => {
    const replace = Boolean(options?.replace)
    commitHistoryNavigation(to, replace)
    if (!String(to).includes('#')) {
      window.scrollTo(0, 0)
    }
  }, [])

  const value = useMemo(() => ({ pathname, navigate }), [pathname, navigate])

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function Route() {
  return null
}

export function Routes({ children }) {
  const { pathname } = useContext(RouterContext)
  const routeNodes = Children.toArray(children)

  for (const child of routeNodes) {
    if (!isValidElement(child) || !child.props?.path) continue
    const params = matchRoute(child.props.path, pathname)
    if (params !== null) {
      return (
        <RouteParamsContext.Provider value={params}>
          {child.props.element ?? null}
        </RouteParamsContext.Provider>
      )
    }
  }

  return null
}

export function Navigate({ to, replace = false }) {
  useEffect(() => {
    if (normalizePath(window.location.pathname) !== normalizePath(to)) {
      commitHistoryNavigation(to, replace)
    }
  }, [to, replace])

  return null
}

export function Link({ to, onClick, children, ...rest }) {
  const { navigate } = useContext(RouterContext)

  function handleClick(event) {
    onClick?.(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return
    }
    event.preventDefault()
    navigate(to)
  }

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}
