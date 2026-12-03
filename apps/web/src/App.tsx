import { useEffect, useState } from 'react'
import { LoginPage } from './components/pages/LoginPage'
import { SignupPage } from './components/pages/SignupPage'

// No router dependency yet: a minimal hash-based switch between the auth pages.
function App() {
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return hash === '#/cadastro' ? <SignupPage /> : <LoginPage />
}

export default App
