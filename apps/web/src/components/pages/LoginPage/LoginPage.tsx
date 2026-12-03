import { useState } from 'react'
import { signIn } from '../../../api/auth'
import { getErrorMessage } from '../../../api/errors'
import { setToken } from '../../../api/tokenStorage'
import { AuthSwitchPrompt } from '../../molecules/AuthSwitchPrompt'
import { LoginForm } from '../../organisms/LoginForm'
import type { LoginValues } from '../../organisms/LoginForm'
import { SocialLogin } from '../../organisms/SocialLogin'
import type { SocialProvider } from '../../organisms/SocialLogin'
import { AuthTemplate } from '../../templates/AuthTemplate'

export function LoginPage() {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()

  async function handleLogin({ email, password, remember }: LoginValues) {
    setSubmitting(true)
    setError(undefined)
    try {
      const { accessToken } = await signIn({ email, password })
      setToken(accessToken, remember)
      window.location.hash = '#/'
    } catch (err) {
      setError(getErrorMessage(err, { 401: 'Email ou senha inválidos.' }))
      setSubmitting(false)
    }
  }

  // The API has no social login endpoints yet.
  function handleSocialLogin(_provider: SocialProvider) {}

  return (
    <AuthTemplate
      bannerSrc="/banner-login.png"
      bannerAlt="Pessoa programando em frente a telas com código"
      title="Login"
      subtitle="Boas-vindas! Faça seu login."
    >
      <LoginForm onSubmit={(values) => void handleLogin(values)} submitting={submitting} error={error} />
      <div className="mt-6">
        <SocialLogin onSelect={handleSocialLogin} />
      </div>
      <AuthSwitchPrompt text="Ainda não tem conta?" href="#/cadastro" icon="clipboard">
        Crie seu cadastro!
      </AuthSwitchPrompt>
    </AuthTemplate>
  )
}
