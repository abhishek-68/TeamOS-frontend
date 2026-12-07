import { createContext, useContext } from 'react'

export const RouterContext = createContext({
  pathname: '/',
  navigate: () => {},
})

export const RouteParamsContext = createContext({})

export function useNavigate() {
  return useContext(RouterContext).navigate
}

export function useParams() {
  return useContext(RouteParamsContext)
}
