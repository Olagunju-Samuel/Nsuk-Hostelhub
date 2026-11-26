import { databaseSetupMessage, missingSqlConfiguration, sqlPool } from '@/lib/sql-db'

export const runtime = 'nodejs'

export async function GET() {
  const missingConfiguration = missingSqlConfiguration()
  if (missingConfiguration.length) {
    return Response.json(
      { status: 'unavailable', database: 'unconfigured', missingConfiguration },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }
  try {
    await sqlPool().query('SELECT 1')
    const [rows] = await sqlPool().query(
      `SELECT TABLE_NAME FROM information_schema.tables
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME IN ('users', 'complaints', 'complaint_updates', 'sessions')`,
    )
    const present = new Set((rows as Array<{ TABLE_NAME: string }>).map(({ TABLE_NAME }) => TABLE_NAME))
    const requiredTables = ['users', 'complaints', 'complaint_updates', 'sessions']
    const missingTables = requiredTables.filter((table) => !present.has(table))
    if (missingTables.length) {
      return Response.json(
        { status: 'unavailable', database: 'schema-missing', missingTables, migration: 'migrations/001_create_hostelhub.sql' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      )
    }
    return Response.json({ status: 'ok', database: 'connected' }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : 'UNKNOWN'
    console.error('[api/health] Database check failed', { code })
    return Response.json({ status: 'unavailable', database: 'unavailable', message: databaseSetupMessage(error) }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
