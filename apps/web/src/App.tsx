import { useEffect, useState } from 'react'
import { getToken } from './api/tokenStorage'
import { HomePage } from './components/pages/HomePage'
import { LoginPage } from './components/pages/LoginPage'
import { SignupPage } from './components/pages/SignupPage'

const AUTH_ROUTES = ['#/login', '#/cadastro']

// Signed-out users only see the auth pages; signed-in users skip them.
function resolveRoute(hash: string): string {
  const signedIn = getToken() !== null
  if (signedIn && AUTH_ROUTES.includes(hash)) return '#/'
  if (!signedIn && !AUTH_ROUTES.includes(hash)) return '#/login'
  return hash
}

// No router dependency yet: a minimal hash-based switch between the pages.
function App() {
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const route = resolveRoute(hash)

  useEffect(() => {
    if (route !== hash) window.location.replace(route)
  }, [route, hash])

  if (route === '#/cadastro') return <SignupPage />
  if (route === '#/login') return <LoginPage />
  return <HomePage />
}

export default App
