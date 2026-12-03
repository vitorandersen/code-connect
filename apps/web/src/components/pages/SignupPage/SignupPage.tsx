import { useState } from 'react'
import { signIn, signUp } from '../../../api/auth'
import { getErrorMessage } from '../../../api/errors'
import { setToken } from '../../../api/tokenStorage'
import { AuthSwitchPrompt } from '../../molecules/AuthSwitchPrompt'
import { SignupForm } from '../../organisms/SignupForm'
import type { SignupValues } from '../../organisms/SignupForm'
import { SocialLogin } from '../../organisms/SocialLogin'
import type { SocialProvider } from '../../organisms/SocialLogin'
import { AuthTemplate } from '../../templates/AuthTemplate'

export function SignupPage() {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()

  async function handleSignup({ name, email, password, remember }: SignupValues) {
    setSubmitting(true)
    setError(undefined)
    try {
      await signUp({ name, email, password })
      // Signing up doesn't open a session: log in with the same credentials.
      const { accessToken } = await signIn({ email, password })
      setToken(accessToken, remember)
      window.location.hash = '#/'
    } catch (err) {
      setError(getErrorMessage(err, { 409: 'Este email já está cadastrado.' }))
      setSubmitting(false)
    }
  }

  // The API has no social login endpoints yet.
  function handleSocialLogin(_provider: SocialProvider) {}

  return (
    <AuthTemplate
      bannerSrc="/banner-cadastro.png"
      bannerAlt="Pessoa programando em frente a telas com código"
      title="Cadastro"
      subtitle="Olá! Preencha seus dados."
    >
      <SignupForm onSubmit={(values) => void handleSignup(values)} submitting={submitting} error={error} />
      <div className="mt-6">
        <SocialLogin onSelect={handleSocialLogin} />
      </div>
      <AuthSwitchPrompt text="Já tem conta?" href="#/login" icon="login">
        Faça seu login!
      </AuthSwitchPrompt>
    </AuthTemplate>
  )
}
