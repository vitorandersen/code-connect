import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../atoms/Button'
import { Checkbox } from '../../atoms/Checkbox'
import { FormField } from '../../molecules/FormField'

export type SignupValues = { name: string; email: string; password: string; remember: boolean }

type SignupFormProps = {
  onSubmit: (values: SignupValues) => void
  /** Disables the form while the request is in flight. */
  submitting?: boolean
  /** Form-level error, e.g. an email that is already registered. */
  error?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Mirrors the API's CreateUserDto constraints, so most mistakes are caught before the request.
function validate({ name, email, password }: SignupValues) {
  return {
    name: !name ? 'Informe seu nome' : name.length < 2 ? 'O nome deve ter pelo menos 2 caracteres' : undefined,
    email: !email ? 'Informe seu email' : EMAIL_PATTERN.test(email) ? undefined : 'Informe um email válido',
    password: !password
      ? 'Crie uma senha'
      : password.length < 8
        ? 'A senha deve ter pelo menos 8 caracteres'
        : undefined,
  }
}

export function SignupForm({ onSubmit, submitting = false, error }: SignupFormProps) {
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values: SignupValues = {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      password: String(data.get('password') ?? ''),
      remember: data.get('remember') === 'on',
    }
    const next = validate(values)
    setErrors(next)
    if (!next.name && !next.email && !next.password) onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="flex flex-col gap-4">
      <FormField label="Nome" name="name" placeholder="Nome completo" autoComplete="name" error={errors.name} />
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
          autoComplete="new-password"
          error={errors.password}
        />
        <Checkbox label="Lembrar-me" name="remember" defaultChecked />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <Button type="submit" iconRight="arrow-right" className="mt-2" disabled={submitting}>
        {submitting ? 'Cadastrando…' : 'Cadastrar'}
      </Button>
    </form>
  )
}
