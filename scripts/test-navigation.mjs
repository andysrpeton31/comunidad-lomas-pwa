import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
const code=ts.transpileModule(readFileSync(new URL('../src/services/navigationMotion.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {TAB,initialNavigation,navigationReducer:r,visibleView,viewRole}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const request=(s,intent)=>r(s,{type:'request',intent})
const finish=s=>r(s,{type:'finish',revision:s.revision})
const tab=(s,n,route={})=>request(s,{kind:'tab',tab:n,...route})
const side=(s,name)=>request(s,{kind:'side',side:name})
const profile=(s,page='main')=>request(s,{kind:'profile',page})
assert.deepEqual(TAB,{inicio:0,tramites:1,gestiones:2,asistencia:3})
const views=[0,1,2,3,'notifications','profile','agenda']
let count=0
for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(const overlay of [null,'notifications','profile','agenda']){
 let s=finish(tab(initialNavigation,a))
 if(overlay==='notifications')s=finish(side(s,'notifications'))
 else if(overlay==='profile')s=finish(profile(s))
 else if(overlay==='agenda')s=finish(request(s,{kind:'agenda'}))
 s=tab(s,b)
 assert.equal(s.side,null);assert.equal(s.tab,b);assert.equal(s.profileOpen,false);assert.equal(s.agendaOpen,false)
 if(a===b&&!overlay)assert.equal(s.motion,null)
 else{
  assert.deepEqual(s.motion,{from:overlay??a,to:b,direction:b>a?'left':b<a?'right':overlay==='profile'?'left':'right'})
  assert.equal(views.filter(v=>viewRole(s,v)!=='hidden').length,2)
  assert.equal(viewRole(s,b),'enter');assert.equal(viewRole(s,overlay??a),'exit')
 }
 s=finish(s);assert.equal(s.motion,null);assert.equal(s.pending,null);assert.equal(visibleView(s),b);count++
}
for(let a=0;a<4;a++){
 let s=finish(tab(initialNavigation,a))
 s=profile(s);assert.deepEqual(s.motion,{from:a,to:'profile',direction:'right'});s=finish(s)
 s=profile(s,'account');assert.equal(s.motion,null);assert.equal(s.profilePage,'account')
 s=side(s,'notifications');assert.deepEqual(s.motion,{from:'profile',to:'notifications',direction:'left'});s=finish(s)
 s=side(s,null);assert.deepEqual(s.motion,{from:'notifications',to:'profile',direction:'right'});s=finish(s);assert.equal(s.profilePage,'account')
 s=profile(s,'main');s=tab(s,a);assert.deepEqual(s.motion,{from:'profile',to:a,direction:'left'});s=finish(s);assert.equal(visibleView(s),a)
 s=finish(request(s,{kind:'agenda'}));s=finish(side(s,'notifications'));s=finish(side(s,null));assert.equal(visibleView(s),'agenda');s=finish(tab(s,a));assert.equal(visibleView(s),a)
 count++
}
let s=profile(initialNavigation);s=tab(s,1);s=tab(s,3);s=finish(s)
assert.deepEqual(s.motion,{from:'profile',to:3,direction:'left'})
s=finish(s);s=tab(s,TAB.gestiones,{bookingPage:'rules'});s=finish(s);assert.equal(s.bookingPage,'rules')
s=tab(s,TAB.gestiones,{bookingPage:'schedule'});assert.equal(s.motion,null);assert.equal(s.bookingPage,'schedule')
assert.equal(r(s,{type:'finish',revision:s.revision-1}),s)
console.log('Navigation: '+count+' combinations plus rapid-input scenarios passed.')
