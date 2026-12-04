import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'
const build = process.env.VITE_BUILD_ID || 'local'
writeFileSync('dist/version.json', JSON.stringify({build}))
const sw = readFileSync('dist/sw.js', 'utf8').replaceAll('__BUILD_ID__', build)
writeFileSync('dist/sw.js', sw)

// Retain the SIL Open Font License with the distributed webfont assets.
copyFileSync('node_modules/@fontsource-variable/montserrat/LICENSE', 'dist/montserrat-LICENSE.txt')
