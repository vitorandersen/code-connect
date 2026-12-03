import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../atoms/Button'
import { Checkbox } from '../../atoms/Checkbox'
import { FormField } from '../../molecules/FormField'

export type SignupValues = { name: string; email: string; password: string; remember: boolean }

type SignupFormProps = { onSubmit: (values: SignupValues) => void }

export function SignupForm({ onSubmit }: SignupFormProps) {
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
    const next = {
      name: values.name ? undefined : 'Informe seu nome',
      email: values.email ? undefined : 'Informe seu email',
      password: values.password ? undefined : 'Crie uma senha',
    }
    setErrors(next)
    if (!next.name && !next.email && !next.password) onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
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
      <Button type="submit" iconRight="arrow-right" className="mt-2">
        Cadastrar
      </Button>
    </form>
  )
}
