import { readFileSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

const base = new URL('../public/icons/', import.meta.url)
const source = readFileSync(new URL('comunidad-v4-source.svg', base), 'utf8')
// Original is a 142 × 142 square, with a full-bleed background rect and white path logo.
const paths = source.match(/<path\b[^>]*\/>/g)
if (!paths || paths.length !== 19 || !source.includes('viewBox="0 0 142 142"')) {
  throw new Error('Unexpected icon source structure')
}
const first = source.indexOf(paths[0])
const last = source.lastIndexOf(paths.at(-1)) + paths.at(-1).length
// Only the logo is reduced, not the gradient background.
const maskable = source.slice(0, first) +
  '<g transform="translate(71 71) scale(0.90) translate(-71 -71)">' +
  source.slice(first, last) + '</g>' + source.slice(last)

for (const [purpose, svg] of [['any', source], ['maskable', maskable]]) {
  for (const size of [192, 512]) {
    const png = new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render()
    if (png.width !== size || png.height !== size) throw new Error('Invalid icon dimensions')
    writeFileSync(new URL('comunidad-v4-' + purpose + '-' + size + '.png', base), png.asPng())
    console.log('Generated Comunidad Lomas icon:', purpose, size)
  }
}
