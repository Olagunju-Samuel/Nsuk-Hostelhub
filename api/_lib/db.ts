import 'server-only'

import mysql, { type Pool, type PoolConnection } from 'mysql2/promise'

declare global {
  // eslint-disable-next-line no-var
  var hostelHubSqlPool: Pool | undefined
}

const requiredEnv = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'] as const

export function getPool(): Pool {
  const missing = requiredEnv.filter((key) => !process.env[key])
  if (missing.length) throw new Error(`Missing database configuration: ${missing.join(', ')}`)
  if (!global.hostelHubSqlPool) {
    global.hostelHubSqlPool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: Number(process.env.DB_POOL_SIZE || 3),
      queueLimit: 0,
      enableKeepAlive: true,
      ssl: process.env.DB_SSL === 'false' ? undefined : { rejectUnauthorized: true },
      charset: 'utf8mb4',
      timezone: 'Z',
    })
  }
  return global.hostelHubSqlPool
}

export async function inTransaction<T>(work: (connection: PoolConnection) => Promise<T>): Promise<T> {
  const connection = await getPool().getConnection()
  try {
    await connection.beginTransaction()
    const result = await work(connection)
    await connection.commit()
    return result
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
