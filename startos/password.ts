import { pbkdf2Sync, randomBytes } from 'crypto'

/** Must match hash_password in Vulgarr's app/db/session.py. */
export function hashPassword(password: string) {
  const salt = randomBytes(16)
  const digest = pbkdf2Sync(password, salt, 200_000, 32, 'sha256')
  return `${salt.toString('hex')}$${digest.toString('hex')}`
}
