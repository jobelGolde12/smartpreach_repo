import { unzipSync } from 'fflate'

/** Hard cap for a single deck. Kept well below browser blob limits. */
export const MAX_PRESENTATION_BYTES = 100 * 1024 * 1024

export const PPTX_MIME =
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'

const ACCEPTED_MIME_TYPES = new Set([
  PPTX_MIME,
  'application/zip',
  'application/x-zip-compressed',
  'application/octet-stream',
  '',
])

const REQUIRED_ARCHIVE_ENTRIES = ['[Content_Types].xml', 'ppt/presentation.xml']

export interface PresentationFileMeta {
  name: string
  size: number
  type: string
}

export type ValidationResult = { ok: true } | { ok: false; error: string }

export function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot).toLowerCase()
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** exponent
  const rounded = value >= 10 || exponent === 0 ? String(Math.round(value)) : value.toFixed(1).replace(/\.0$/, '')
  return `${rounded} ${units[exponent]}`
}

/** Turns "Sunday Sermon.pptx" into a readable, length-limited title. */
export function presentationTitleFromFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, '')
  const cleaned = base.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim()
  return (cleaned || 'Untitled presentation').slice(0, 120)
}

export function validatePresentationMeta(meta: PresentationFileMeta): ValidationResult {
  const extension = fileExtension(meta.name)

  if (extension === '.ppt') {
    return {
      ok: false,
      error:
        'Legacy .ppt files are not supported. Open the file in PowerPoint and use "Save As" to create a .pptx file.',
    }
  }

  if (extension !== '.pptx') {
    return { ok: false, error: 'Choose a PowerPoint presentation (.pptx).' }
  }

  if (!ACCEPTED_MIME_TYPES.has(meta.type.toLowerCase())) {
    return { ok: false, error: 'This file does not look like a PowerPoint presentation.' }
  }

  if (meta.size <= 0) {
    return { ok: false, error: 'This file is empty.' }
  }

  if (meta.size > MAX_PRESENTATION_BYTES) {
    return {
      ok: false,
      error: `This presentation is ${formatBytes(meta.size)}. The maximum size is ${formatBytes(MAX_PRESENTATION_BYTES)}.`,
    }
  }

  return { ok: true }
}

/**
 * Validates the actual bytes, not just the filename. PowerPoint files are ZIP
 * archives, so a valid deck must start with the ZIP signature and contain the
 * OOXML presentation parts.
 */
export async function validatePresentationFile(file: File): Promise<ValidationResult> {
  const metaResult = validatePresentationMeta(file)
  if (!metaResult.ok) return metaResult

  const header = new Uint8Array(await file.slice(0, 4).arrayBuffer())
  const isZip =
    header.length === 4 &&
    header[0] === 0x50 &&
    header[1] === 0x4b &&
    header[2] === 0x03 &&
    header[3] === 0x04

  if (!isZip) {
    return {
      ok: false,
      error: 'This file is not a valid PowerPoint presentation. It may be corrupted or renamed.',
    }
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const entries = unzipSync(bytes, {
      filter: (entry) => REQUIRED_ARCHIVE_ENTRIES.includes(entry.name),
    })
    const missing = REQUIRED_ARCHIVE_ENTRIES.filter((name) => !entries[name])
    if (missing.length > 0) {
      return {
        ok: false,
        error: 'This file is not a valid PowerPoint presentation. It may be corrupted or password-protected.',
      }
    }
  } catch {
    return {
      ok: false,
      error: 'We could not read this PowerPoint file. It may be corrupted or password-protected.',
    }
  }

  return { ok: true }
}
