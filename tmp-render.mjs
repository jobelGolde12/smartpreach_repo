import { readFile } from 'node:fs/promises'
import { loadPptx, listSlides, renderPresentation } from '@meshesha/pptxjs'
const bytes = await readFile('/tmp/smartpreach-test.pptx')
const pkg = await loadPptx(bytes)
const slides = listSlides(pkg)
const one = renderPresentation(pkg, { slides: [1] })
console.log('slides:', slides.length, slides.map(s => s.number + ':' + s.hidden).join(','))
console.log('size:', one.width + 'x' + one.height, 'ratio', (one.width / one.height).toFixed(3))
console.log('slide1 html chars:', one.slides[0].html.length, 'css chars:', one.css.length)
const all = renderPresentation(pkg)
console.log('notes:', JSON.stringify(all.slides.map(s => s.notes)))
console.log('errors:', all.slides.map(s => s.error && s.error.message).filter(Boolean))
console.log('html has table:', all.slides[2].html.includes('<table'))
