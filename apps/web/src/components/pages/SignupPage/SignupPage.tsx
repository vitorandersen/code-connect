import { AuthSwitchPrompt } from '../../molecules/AuthSwitchPrompt'
import { SignupForm } from '../../organisms/SignupForm'
import type { SignupValues } from '../../organisms/SignupForm'
import { SocialLogin } from '../../organisms/SocialLogin'
import type { SocialProvider } from '../../organisms/SocialLogin'
import { AuthTemplate } from '../../templates/AuthTemplate'

export function SignupPage() {
  // The API has no auth endpoints yet; wire these handlers to it when available.
  function handleSignup(_values: SignupValues) {}
  function handleSocialLogin(_provider: SocialProvider) {}

  return (
    <AuthTemplate
      bannerSrc="/banner-cadastro.png"
      bannerAlt="Pessoa programando em frente a telas com código"
      title="Cadastro"
      subtitle="Olá! Preencha seus dados."
    >
      <SignupForm onSubmit={handleSignup} />
      <div className="mt-6">
        <SocialLogin onSelect={handleSocialLogin} />
      </div>
      <AuthSwitchPrompt text="Já tem conta?" href="#/login" icon="login">
        Faça seu login!
      </AuthSwitchPrompt>
    </AuthTemplate>
  )
}
