import { useEffect, useState } from 'react'
import { getCurrentUser, signOut } from '../../../api/auth'
import { getErrorMessage } from '../../../api/errors'
import type { User } from '../../../api/types'
import { Button } from '../../atoms/Button'
import { AppTemplate } from '../../templates/AppTemplate'

export function HomePage() {
  const [user, setUser] = useState<User>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((me) => active && setUser(me))
      .catch((err: unknown) => active && setError(getErrorMessage(err)))
    return () => {
      active = false
    }
  }, [])

  function handleSignOut() {
    signOut()
    window.location.hash = '#/login'
  }

  return (
    <AppTemplate title="Início">
      {error ? (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : user ? (
        <p className="text-xl">Olá, {user.name}!</p>
      ) : (
        <p role="status" className="text-muted">
          Carregando…
        </p>
      )}
      <Button onClick={handleSignOut} iconRight="arrow-right">
        Sair
      </Button>
    </AppTemplate>
  )
}
