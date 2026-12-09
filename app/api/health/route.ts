import { NextResponse } from 'next/server'
import { getTursoClient, initializeDatabase } from '@/lib/turso'
import { logger } from '@/lib/logger'

export const dynamic = 'force-dynamic'

/**
 * Unauthenticated readiness probe: reports whether the process can reach Turso
 * and how long a trivial round trip took. Contains no configuration details.
 */
export async function GET() {
  const startedAt = Date.now()
  const db = getTursoClient()

  if (!db) {
    logger.error('health.database_unconfigured')
    return NextResponse.json({ status: 'degraded', database: 'unconfigured' }, { status: 503 })
  }

  try {
    await initializeDatabase()
    await db.execute({ sql: 'SELECT 1', args: [] })
    const latencyMs = Date.now() - startedAt
    logger.info('health.ok', { latencyMs })
    return NextResponse.json({ status: 'ok', database: 'ok', latencyMs })
  } catch (error) {
    logger.error('health.database_unreachable', error)
    return NextResponse.json({ status: 'degraded', database: 'unreachable' }, { status: 503 })
  }
}
