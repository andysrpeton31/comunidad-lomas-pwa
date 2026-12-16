import assert from 'node:assert/strict'
import {readdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
const allowed=/^var\(--(?:type-(?:title|heading|body|compact|small|editable)|page-title-size|kit-field-font)\)(?:\s*!important)?$/
async function walk(dir){const entries=await readdir(dir,{withFileTypes:true});return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]))).flat()}
let count=0
for(const path of await walk('src')){
 if(path.endsWith('.css')){
  const css=(await readFile(path,'utf8')).replace(/\/\*[\s\S]*?\*\//g,'')
  for(const m of css.matchAll(/\bfont-size\s*:\s*([^;}]+)/g)){count++;assert.ok(allowed.test(m[1].trim()),path+' non-token font-size: '+m[1])}
  for(const m of css.matchAll(/(?:^|[;{])\s*font\s*:\s*([^;}]+)/g))assert.equal(m[1].trim(),'inherit',path+' font shorthand bypasses tokens')
 }else if(path.endsWith('.tsx')){
  const source=await readFile(path,'utf8')
  // Embedded SVG image fixture in ReportFlow is artwork, not live interface text.
  assert.ok(!/\bfontSize\s*[:=]/.test(source),path+' inline fontSize bypasses tokens')
 }
}
console.log('Type audit: '+count+' font-size declarations all use approved tokens or aliases.')
