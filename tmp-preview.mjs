import { readFile, writeFile } from 'node:fs/promises'
import { loadPptx, renderPresentation, BASE_CSS } from '@meshesha/pptxjs'
const pkg = await loadPptx(await readFile('/tmp/smartpreach-test.pptx'))
const p = renderPresentation(pkg)
const html = `<!doctype html><meta charset="utf-8"><style>${BASE_CSS}\n${p.css}\nbody{margin:0;background:#111;display:flex;flex-direction:column;gap:24px;padding:24px;align-items:center}.frame{width:960px;height:540px;overflow:hidden}.frame .slide{width:960px;height:540px;margin:0}</style>${p.slides.map(s => `<div class="pptxjs frame">${s.html}</div>`).join('')}`
await writeFile('/tmp/preview.html', html)
console.log('wrote', html.length)
