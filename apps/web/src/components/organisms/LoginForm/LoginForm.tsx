import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../atoms/Button'
import { Checkbox } from '../../atoms/Checkbox'
import { TextLink } from '../../atoms/TextLink'
import { FormField } from '../../molecules/FormField'

export type LoginValues = { email: string; password: string; remember: boolean }

type LoginFormProps = {
  onSubmit: (values: LoginValues) => void
  /** Disables the form while the request is in flight. */
  submitting?: boolean
  /** Form-level error, e.g. rejected credentials. */
  error?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginForm({ onSubmit, submitting = false, error }: LoginFormProps) {
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values: LoginValues = {
      email: String(data.get('email') ?? '').trim(),
      password: String(data.get('password') ?? ''),
      remember: data.get('remember') === 'on',
    }
    const next = {
      email: !values.email
        ? 'Informe seu email'
        : EMAIL_PATTERN.test(values.email)
          ? undefined
          : 'Informe um email válido',
      password: values.password ? undefined : 'Informe sua senha',
    }
    setErrors(next)
    if (!next.email && !next.password) onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="flex flex-col gap-4">
      <FormField
        label="Email"
        name="email"
        type="email"
        placeholder="Digite seu email"
        autoComplete="email"
        error={errors.email}
      />
      <div className="flex flex-col gap-2">
        <FormField
          label="Senha"
          name="password"
          type="password"
          placeholder="******"
          autoComplete="current-password"
          error={errors.password}
        />
        <div className="flex items-center justify-between">
          <Checkbox label="Lembrar-me" name="remember" defaultChecked />
          <TextLink href="#">Esqueci a senha</TextLink>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <Button type="submit" iconRight="arrow-right" className="mt-2" disabled={submitting}>
        {submitting ? 'Entrando…' : 'Login'}
      </Button>
    </form>
  )
}
