import type { components } from './schema'

// Generated from the API's OpenAPI spec (`pnpm web api:types`); don't redeclare these by hand.
type Schemas = components['schemas']

export type User = Schemas['UserDto']
export type Session = Schemas['SessionDto']
export type CreateUserInput = Schemas['CreateUserDto']
export type CreateSessionInput = Schemas['CreateSessionDto']
