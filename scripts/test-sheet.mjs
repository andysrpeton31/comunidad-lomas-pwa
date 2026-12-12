import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
const code=ts.transpileModule(readFileSync(new URL('../src/services/sheetMotion.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {sheetBounds,resolveSheetDrag:r}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
for(const v of [320,480,640,800,1000])for(const n of [0,2,7,30]){
  const {compact,max}=sheetBounds(v,n)
  assert.ok(compact<=max&&max<=v)
  assert.equal(r(compact,compact-100,compact,max),'dismiss')
  if(max-compact>40){
    assert.equal(r(compact,max,compact,max),'expanded')
    assert.equal(r(max,compact,compact,max),'compact')
  }
}
assert.equal(sheetBounds(800,3).compact,sheetBounds(800,3).max)
assert.deepEqual(sheetBounds(800,3,280),{compact:280,max:280})
assert.deepEqual(sheetBounds(800,30,2000),{compact:736,max:736})
console.log('Dropdown sheet: viewport bounds and drag snap tests passed.')
