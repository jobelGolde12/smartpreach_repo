import { listSlides, loadPptx, renderPresentation } from '@meshesha/pptxjs'

export interface PresentationInspection {
  slideCount: number
  width: number
  height: number
  previewHtml: string
  previewCss: string
}

/**
 * Parses a .pptx in the browser, measures the deck and renders the first slide
 * for the library card. Runs entirely client-side; nothing is uploaded.
 */
export async function inspectPresentation(file: Blob): Promise<PresentationInspection> {
  try {
    const pkg = await loadPptx(file)
    const slides = listSlides(pkg)

    if (slides.length === 0) {
      throw new Error('This presentation has no slides.')
    }

    const firstSlide = slides[0]
    const preview = renderPresentation(pkg, { slides: [firstSlide.number] })
    const rendered = preview.slides[0]

    return {
      slideCount: slides.length,
      width: preview.width,
      height: preview.height,
      previewHtml: rendered?.html ?? '',
      previewCss: preview.css,
    }
  } catch (error) {
    if (error instanceof Error && /no slides/i.test(error.message)) throw error
    throw new Error(
      'We could not process this presentation. It may use features SmartPreach cannot render, or the file may be corrupted. Try exporting it again as .pptx.',
    )
  }
}
