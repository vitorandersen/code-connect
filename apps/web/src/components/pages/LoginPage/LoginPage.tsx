import { AuthSwitchPrompt } from '../../molecules/AuthSwitchPrompt'
import { LoginForm } from '../../organisms/LoginForm'
import type { LoginValues } from '../../organisms/LoginForm'
import { SocialLogin } from '../../organisms/SocialLogin'
import type { SocialProvider } from '../../organisms/SocialLogin'
import { AuthTemplate } from '../../templates/AuthTemplate'

export function LoginPage() {
  // The API has no auth endpoints yet; wire these handlers to it when available.
  function handleLogin(_values: LoginValues) {}
  function handleSocialLogin(_provider: SocialProvider) {}

  return (
    <AuthTemplate
      bannerSrc="/banner-login.png"
      bannerAlt="Pessoa programando em frente a telas com código"
      title="Login"
      subtitle="Boas-vindas! Faça seu login."
    >
      <LoginForm onSubmit={handleLogin} />
      <div className="mt-6">
        <SocialLogin onSelect={handleSocialLogin} />
      </div>
      <AuthSwitchPrompt text="Ainda não tem conta?" href="#/cadastro" icon="clipboard">
        Crie seu cadastro!
      </AuthSwitchPrompt>
    </AuthTemplate>
  )
}
