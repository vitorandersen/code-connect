import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { hashPassword } from '../common/password.js';
import type { Database } from '../database/database.js';
import { users } from '../database/schema.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { User } from './user.entity.js';

const UNIQUE_VIOLATION = '23505';
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Postgres error code of `error`, or of the driver error Drizzle wrapped. */
function postgresErrorCode(error: unknown): string | undefined {
  for (let e = error; e instanceof Error; e = e.cause) {
    if ('code' in e && typeof e.code === 'string') return e.code;
  }
  return undefined;
}

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async create({ name, email, password }: CreateUserDto): Promise<User> {
    const values = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: await hashPassword(password),
    };

    try {
      const [user] = await this.db.insert(users).values(values).returning();
      return user;
    } catch (error) {
      // The unique constraint on email also catches two concurrent sign-ups,
      // which a lookup before the insert would let through.
      if (postgresErrorCode(error) === UNIQUE_VIOLATION) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email.trim().toLowerCase()))
      .limit(1);
    return user;
  }

  async findById(id: string): Promise<User | undefined> {
    // Postgres rejects a malformed uuid with an error; no user has that id.
    if (!UUID_PATTERN.test(id)) return undefined;
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return user;
  }
}
