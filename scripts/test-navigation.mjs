import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
const code=ts.transpileModule(readFileSync(new URL('../src/services/navigationMotion.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {initialNavigation,navigationReducer:r,visibleView,viewRole}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const request=(s,intent)=>r(s,{type:'request',intent})
const finish=s=>r(s,{type:'finish',revision:s.revision})
const tab=(s,n,route={})=>request(s,{kind:'tab',tab:n,...route})
const side=(s,name)=>request(s,{kind:'side',side:name})
const views=[0,1,2,3,'menu','notifications','profile','agenda']
let count=0
for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(const panel of [null,'menu','notifications']){
  let s=finish(tab(initialNavigation,a))
  if(panel)s=finish(side(s,panel))
  s=tab(s,b)
  assert.equal(s.side,null);assert.equal(s.tab,b)
  if(a===b&&!panel){assert.equal(s.motion,null)}
  else{
    assert.deepEqual(s.motion,{from:panel??a,to:b,direction:b>a?'left':b<a?'right':panel==='menu'?'left':'right'})
    assert.equal(views.filter(v=>viewRole(s,v)!=='hidden').length,2)
    assert.equal(viewRole(s,b),'enter')
    assert.equal(viewRole(s,panel??a),'exit')
  }
  s=finish(s);assert.equal(s.motion,null);assert.equal(s.pending,null);assert.equal(visibleView(s),b);count++
}
for(let a=0;a<4;a++)for(const p of ['menu','notifications']){
 let s=finish(tab(initialNavigation,a));s=side(s,p)
 assert.deepEqual(s.motion,{from:a,to:p,direction:p==='menu'?'right':'left'})
 s=finish(s);s=side(s,null)
 assert.deepEqual(s.motion,{from:p,to:a,direction:p==='menu'?'left':'right'});count++
}
let s=side(initialNavigation,'menu')
s=tab(s,1);s=tab(s,3);s=finish(s)
assert.deepEqual(s.motion,{from:'menu',to:3,direction:'left'})
s=side(s,'notifications');s=finish(s)
assert.deepEqual(s.motion,{from:3,to:'notifications',direction:'left'})
s=finish(s);s=side(s,'menu')
assert.deepEqual(s.motion,{from:'notifications',to:'menu',direction:'right'})
s=finish(s);s=side(s,null);s=finish(s);assert.equal(s.motion,null);assert.equal(s.tab,3)
s=tab(s,1,{bookingPage:'rules'});s=finish(s);assert.equal(s.bookingPage,'rules')
s=tab(s,1,{bookingPage:'schedule'});assert.equal(s.motion,null);assert.equal(s.bookingPage,'schedule')
const stale=r(s,{type:'finish',revision:s.revision-1});assert.equal(stale,s)
console.log('Navigation: '+count+' direct motion combinations plus rapid-input scenarios passed.')

for(let i=0;i<4;i++){let p=finish(tab(initialNavigation,i));p=finish(side(p,'menu'));p=request(p,{kind:'profile',page:'main'});assert.equal(p.tab,i);assert.equal(visibleView(p),'profile');p=finish(p);p=request(p,{kind:'profile',page:'account'});assert.equal(p.motion,null);assert.equal(p.profilePage,'account');p=finish(side(p,'notifications'));p=finish(side(p,null));assert.equal(visibleView(p),'profile');p=finish(tab(p,i));assert.equal(visibleView(p),i);assert.equal(p.profileOpen,false)}
console.log('Profile overlay and tab return tests passed.')

for(let i=0;i<4;i++){let p=finish(tab(initialNavigation,i));p=finish(request(p,{kind:'agenda'}));assert.equal(p.tab,i);assert.equal(visibleView(p),'agenda');p=finish(side(p,'notifications'));p=finish(side(p,null));assert.equal(visibleView(p),'agenda');p=finish(tab(p,i));assert.equal(visibleView(p),i);assert.equal(p.agendaOpen,false)}
console.log('Agenda overlay and tab return tests passed.')
