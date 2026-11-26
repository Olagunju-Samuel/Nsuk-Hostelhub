import bcrypt from 'bcryptjs'
import { getPool } from '../_lib/db'

const [fullName, emailArg, passwordArg, secretArg] = process.argv.slice(2)
const email = emailArg?.trim().toLowerCase()
const password = passwordArg
const expectedSecret = process.env.STAFF_SETUP_SECRET

if (!expectedSecret || !secretArg || secretArg !== expectedSecret) {
  console.error('Denied: provide the matching STAFF_SETUP_SECRET as the final argument.')
  process.exit(1)
}
if (!fullName?.trim() || !email || !password || password.length < 12 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Usage: pnpm tsx api/scripts/create-staff.ts "Name" staff@example.edu "LongPasswordHere" "$STAFF_SETUP_SECRET"')
  process.exit(1)
}

const pool = getPool()
try {
  const [existing] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email])
  if ((existing as unknown[]).length) {
    console.error('That email already exists. This script does not change existing accounts.')
    process.exitCode = 1
  } else {
    const passwordHash = await bcrypt.hash(password, 12)
    await pool.execute(
      `INSERT INTO users (full_name, registration_number, email, password_hash, role, is_active)
       VALUES (?, NULL, ?, ?, 'staff', TRUE)`,
      [fullName.trim().slice(0, 160), email, passwordHash],
    )
    console.log(`Authorized staff account created for ${email}.`)
  }
} finally {
  await pool.end()
}
