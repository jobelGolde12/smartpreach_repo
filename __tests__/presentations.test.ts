import { describe, expect, it } from 'vitest'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { strToU8, zipSync } from 'fflate'
import { inspectPresentation } from '@/lib/presentations/parse'
import {
  MAX_PRESENTATION_BYTES,
  PPTX_MIME,
  fileExtension,
  formatBytes,
  presentationTitleFromFileName,
  validatePresentationFile,
  validatePresentationMeta,
} from '@/lib/presentations/validation'

const fixturePath = path.join(__dirname, 'fixtures', 'sermon-sample.pptx')

function makeFile(bytes: Uint8Array, name = 'deck.pptx', type = PPTX_MIME): File {
  return new File([bytes as unknown as BlobPart], name, { type })
}

function validArchive(): Uint8Array {
  return zipSync({
    '[Content_Types].xml': strToU8('<Types/>'),
    'ppt/presentation.xml': strToU8('<p:presentation/>'),
  })
}

describe('PowerPoint validation', () => {
  it('accepts a well-formed .pptx', async () => {
    await expect(validatePresentationFile(makeFile(validArchive()))).resolves.toEqual({ ok: true })
  })

  it('accepts an uppercase extension', async () => {
    const result = await validatePresentationFile(makeFile(validArchive(), 'SUNDAY.PPTX'))
    expect(result.ok).toBe(true)
  })

  it('rejects legacy .ppt with an export hint', () => {
    const result = validatePresentationMeta({ name: 'old.ppt', size: 100, type: 'application/vnd.ms-powerpoint' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/Save As/i)
  })

  it('rejects non-powerpoint files', async () => {
    const result = await validatePresentationFile(makeFile(strToU8('hello'), 'notes.txt', 'text/plain'))
    expect(result.ok).toBe(false)
  })

  it('rejects empty files', () => {
    const result = validatePresentationMeta({ name: 'empty.pptx', size: 0, type: PPTX_MIME })
    expect(result.ok).toBe(false)
  })

  it('rejects files above the size limit', () => {
    const result = validatePresentationMeta({
      name: 'huge.pptx',
      size: MAX_PRESENTATION_BYTES + 1,
      type: PPTX_MIME,
    })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/maximum size/i)
  })

  it('rejects a renamed non-zip file', async () => {
    const result = await validatePresentationFile(makeFile(strToU8('not a zip at all'), 'fake.pptx'))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/not a valid/i)
  })

  it('rejects a zip that is not a presentation', async () => {
    const archive = zipSync({ 'readme.txt': strToU8('hi') })
    const result = await validatePresentationFile(makeFile(archive))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/not a valid/i)
  })

  it('extracts a readable title from the filename', () => {
    expect(presentationTitleFromFileName('Sunday   Morning Sermon.pptx')).toBe('Sunday Morning Sermon')
    expect(presentationTitleFromFileName('.pptx')).toBe('Untitled presentation')
  })

  it('formats sizes and extensions', () => {
    expect(fileExtension('a/b/Deck.PPTX')).toBe('.pptx')
    expect(fileExtension('no-extension')).toBe('')
    expect(formatBytes(1024)).toBe('1 KB')
  })
})

describe('PowerPoint rendering', () => {
  it('parses slides, preserves 16:9 geometry, and renders the first slide', async () => {
    const bytes = await readFile(fixturePath)
    const file = makeFile(new Uint8Array(bytes), 'sermon-sample.pptx')

    const inspection = await inspectPresentation(file)

    expect(inspection.slideCount).toBe(3)
    expect(inspection.width / inspection.height).toBeCloseTo(16 / 9, 2)
    expect(inspection.previewHtml).toContain('slide')
    expect(inspection.previewCss.length).toBeGreaterThan(0)
  })

  it('accepts the realistic fixture through validation', async () => {
    const bytes = await readFile(fixturePath)
    const result = await validatePresentationFile(makeFile(new Uint8Array(bytes), 'sermon-sample.pptx'))
    expect(result).toEqual({ ok: true })
  })

  it('reports a friendly error for unusable presentations', async () => {
    const archive = zipSync({
      '[Content_Types].xml': strToU8('<Types/>'),
      'ppt/presentation.xml': strToU8('<p:presentation/>'),
    })
    await expect(inspectPresentation(makeFile(archive))).rejects.toThrow(/no slides/i)
  })
})
