import { useEffect, useState } from 'react'
import { isAuthenticated } from './api/tokenStorage'
import { FeedPage } from './components/pages/FeedPage'
import { LoginPage } from './components/pages/LoginPage'
import { PostPage } from './components/pages/PostPage'
import { SignupPage } from './components/pages/SignupPage'
import { parseRoute } from './routes'

// No router dependency yet: a minimal hash-based switch between the pages.
function App() {
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const route = parseRoute(hash)
  // Logged-in users skip the auth pages; unknown addresses go to the feed.
  const redirect =
    route.name === 'not-found' || ((route.name === 'login' || route.name === 'signup') && isAuthenticated())
      ? '#/'
      : null

  useEffect(() => {
    if (redirect) window.location.replace(redirect)
  }, [redirect])

  // Each page starts at the top, like a normal page load.
  useEffect(() => {
    window.scrollTo?.(0, 0)
  }, [hash])

  if (redirect) return null
  if (route.name === 'signup') return <SignupPage />
  if (route.name === 'login') return <LoginPage />
  if (route.name === 'post') return <PostPage key={route.id} id={route.id} />
  return <FeedPage />
}

export default App
