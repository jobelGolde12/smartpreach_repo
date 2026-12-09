import pptxgen from 'pptxgenjs'

const pptx = new pptxgen()
pptx.layout = 'LAYOUT_16x9'
pptx.author = 'SmartPreach QA'
pptx.title = 'Sunday Morning Sermon'

// 1x1 red pixel PNG
const pixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

// Slide 1 — title with dark background and accent bar
let s = pptx.addSlide()
s.background = { color: '0F172A' }
s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.35, h: 7.5, fill: { color: '2563EB' } })
s.addText('Walking by Faith', {
  x: 1.1, y: 2.0, w: 11, h: 1.4, fontSize: 54, bold: true,
  color: 'FFFFFF', fontFace: 'Georgia', align: 'left',
})
s.addText('Sunday Morning Service  •  December 6, 2026', {
  x: 1.1, y: 3.4, w: 11, h: 0.6, fontSize: 20, color: '94A3B8', fontFace: 'Arial',
})
s.addText('Pastor Test', {
  x: 1.1, y: 5.6, w: 6, h: 0.5, fontSize: 16, color: '60A5FA', fontFace: 'Arial',
})
s.addNotes('Welcome the congregation. Open with a prayer.')

// Slide 2 — verse with mixed formatting and shapes
s = pptx.addSlide()
s.background = { color: 'F8FAFC' }
s.addShape(pptx.ShapeType.roundRect, {
  x: 0.8, y: 0.8, w: 11.7, h: 5.9, rectRadius: 0.12,
  fill: { color: 'FFFFFF' }, line: { color: 'E2E8F0', width: 1 },
})
s.addText('2 Corinthians 5:7', {
  x: 1.3, y: 1.3, w: 9, h: 0.6, fontSize: 30, bold: true, color: '1D4ED8', fontFace: 'Georgia',
})
s.addText([
  { text: '(For we walk by faith, not by sight:)', options: { italic: true, fontSize: 26, color: '0F172A', fontFace: 'Georgia' } },
], { x: 1.3, y: 2.2, w: 9.5, h: 2.2, align: 'left' })
s.addImage({ data: pixel, x: 10.2, y: 4.8, w: 1.6, h: 0.9 })
s.addShape(pptx.ShapeType.chevron, { x: 1.3, y: 4.9, w: 2, h: 0.6, fill: { color: 'DBEAFE', transparency: 30 } })
s.addNotes('Emphasise that faith is not sight. Read the verse slowly.')

// Slide 3 — table and bullet list
s = pptx.addSlide()
s.background = { color: 'FFFFFF' }
s.addText('Three Steps of Faith', {
  x: 0.6, y: 0.4, w: 8, h: 0.7, fontSize: 34, bold: true, color: '0F172A', fontFace: 'Arial',
})
s.addTable(
  [
    [{ text: 'Step', options: { bold: true, color: 'FFFFFF', fill: { color: '2563EB' } } },
     { text: 'Scripture', options: { bold: true, color: 'FFFFFF', fill: { color: '2563EB' } } }],
    ['Hear', 'Romans 10:17'],
    ['Trust', 'Proverbs 3:5-6'],
    ['Walk', '2 Corinthians 5:7'],
  ],
  { x: 0.7, y: 1.4, w: 6.4, h: 2.6, fontSize: 16, border: { pt: 1, color: 'CBD5E1' }, color: '0F172A' },
)
s.addText(
  [
    { text: 'Faith begins with hearing\n', options: { bullet: true, fontSize: 18, color: '0F172A' } },
    { text: 'Trust grows through obedience\n', options: { bullet: true, fontSize: 18, color: '0F172A' } },
    { text: 'Walk one step at a time', options: { bullet: true, fontSize: 18, color: '0F172A' } },
  ],
  { x: 0.7, y: 4.3, w: 8.6, h: 1.5, fontFace: 'Arial' },
)
s.addNotes('Use the table to show the progression. Invite the congregation to name one step.')

await pptx.writeFile({ fileName: '/tmp/smartpreach-test.pptx' })
console.log('written')
