/**
 * Minimal structured logger.
 *
 * Emits one JSON object per line so server logs stay machine-readable (and can
 * be shipped to any log drain) without adding a logging dependency. Level
 * filtering is opt-in through LOG_LEVEL; the default keeps info and above.
 */

type Level = 'debug' | 'info' | 'warn' | 'error'

const LEVEL_WEIGHT: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 }

function configuredLevel(): Level {
  const raw = (process.env.LOG_LEVEL || '').toLowerCase()
  return raw === 'debug' || raw === 'info' || raw === 'warn' || raw === 'error' ? raw : 'info'
}

function write(level: Level, event: string, fields?: Record<string, unknown>) {
  if (LEVEL_WEIGHT[level] < LEVEL_WEIGHT[configuredLevel()]) return

  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    event,
    ...fields,
  })

  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else if (level === 'debug') console.debug(line)
  else console.info(line)
}

function errorFields(error: unknown) {
  if (error instanceof Error) {
    return { error: error.message, errorName: error.name }
  }
  return { error: String(error) }
}

export const logger = {
  debug: (event: string, fields?: Record<string, unknown>) => write('debug', event, fields),
  info: (event: string, fields?: Record<string, unknown>) => write('info', event, fields),
  warn: (event: string, fields?: Record<string, unknown>) => write('warn', event, fields),
  error: (event: string, error?: unknown, fields?: Record<string, unknown>) =>
    write('error', event, { ...(error === undefined ? {} : errorFields(error)), ...fields }),

  /**
   * Start a timer for one operation. The returned function logs the elapsed
   * time once; call it in a `finally` block.
   */
  timer(event: string, fields?: Record<string, unknown>) {
    const startedAt = Date.now()
    return (result?: 'ok' | 'error', extra?: Record<string, unknown>) => {
      write(result === 'error' ? 'error' : 'info', event, {
        durationMs: Date.now() - startedAt,
        ...fields,
        ...extra,
      })
    }
  },
}
