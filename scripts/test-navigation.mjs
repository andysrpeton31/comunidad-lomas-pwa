import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
const code=ts.transpileModule(readFileSync(new URL('../src/services/navigationMotion.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {initialNavigation,navigationReducer:r}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const request=(s,intent)=>r(s,{type:'request',intent})
const finish=s=>r(s,{type:'finish',revision:s.revision})
const tab=(s,n,route={})=>request(s,{kind:'tab',tab:n,...route})
const side=(s,name)=>request(s,{kind:'side',side:name})
let count=0
for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(const panel of ['menu','notifications']){
  let s=finish(tab(initialNavigation,a))
  s=finish(side(s,panel))
  s=tab(s,b)
  assert.equal(s.side,null);assert.equal(s.tab,a);assert.equal(s.phase,'panel')
  s=finish(s);assert.equal(s.tab,b);assert.equal(s.phase,a===b?'idle':'tabs')
  s=finish(s);assert.equal(s.phase,'idle');assert.equal(s.pending,null);count++
}
let s=side(initialNavigation,'menu')
s=tab(s,1);s=tab(s,3);s=finish(s)
assert.equal(s.phase,'panel');assert.equal(s.tab,0);assert.equal(s.side,null)
s=finish(s);assert.equal(s.tab,3);assert.equal(s.phase,'tabs')
s=side(s,'notifications');s=finish(s);assert.equal(s.side,'notifications');assert.equal(s.phase,'panel')
s=side(s,null);s=finish(s);assert.equal(s.side,null);s=finish(s);assert.equal(s.phase,'idle')
s=tab(s,1,{bookingPage:'rules'});s=finish(s);assert.equal(s.bookingPage,'rules')
s=tab(s,1,{bookingPage:'schedule'});assert.equal(s.phase,'idle');assert.equal(s.bookingPage,'schedule')
const stale=r(s,{type:'finish',revision:s.revision-1});assert.equal(stale,s)
console.log('Navigation transitions: '+count+' panel/tab combinations and rapid input scenarios passed.')
