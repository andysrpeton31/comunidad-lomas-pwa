import {useRef,useState,type PointerEvent} from 'react'
import {OnboardingIllustration,type OnboardingConcept} from './OnboardingIllustration'

type Slide={title:string;description:string;visual:OnboardingConcept}
type Gesture={id:number;x:number;y:number;dx:number;axis:'pending'|'horizontal'|'vertical'}

/** Only the artwork and copy move; brand and controls stay outside the rail. */
export function OnboardingSlider({slides,active,onChange}:{slides:Slide[];active:number;onChange:(index:number)=>void}){
 const gesture=useRef<Gesture|null>(null)
 const [drag,setDrag]=useState<number|null>(null)
 const clamp=(index:number)=>Math.max(0,Math.min(slides.length-1,index))
 function start(e:PointerEvent<HTMLDivElement>){
  if(!e.isPrimary||e.button!==0||gesture.current)return
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,axis:'pending'}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e:PointerEvent<HTMLDivElement>){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return
  const dx=e.clientX-g.x,dy=e.clientY-g.y
  if(g.axis==='pending'&&Math.max(Math.abs(dx),Math.abs(dy))>=8)g.axis=Math.abs(dx)>Math.abs(dy)?'horizontal':'vertical'
  if(g.axis!=='horizontal')return
  g.dx=dx
  const width=e.currentTarget.clientWidth
  // No wrapping, blank slides, or leaving onboarding from a swipe.
  setDrag(Math.max(active===slides.length-1?0:-width,Math.min(active===0?0:width,dx)))
 }
 function finish(e:PointerEvent<HTMLDivElement>,cancel=false){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return
  gesture.current=null
  if(!cancel&&g.axis==='horizontal'&&Math.abs(g.dx)>=Math.min(56,e.currentTarget.clientWidth*.18))onChange(clamp(active+(g.dx<0?1:-1)))
  setDrag(null)
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
 }
 return <div className="onboard-rail" role="region" aria-roledescription="carrusel" aria-label="Introducción a Comunidad Lomas" tabIndex={0}
  onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();onChange(clamp(active+(e.key==='ArrowRight'?1:-1)))}}}
  onPointerDown={start} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)}>
  <div className={'onboard-track'+(drag!==null?' is-dragging':'')} style={{transform:'translate3d(calc('+(-active*100)+'% + '+(drag??0)+'px),0,0)'}}>
   {slides.map((s,i)=><div key={s.visual} className="onboard-slide" role="group" aria-roledescription="diapositiva" aria-label={(i+1)+' de '+slides.length} aria-hidden={i!==active} data-active={i===active?'true':'false'}>
    <div className="onboard-visual"><OnboardingIllustration concept={s.visual}/></div>
    <div className="onboard-title"><h1>{s.title}</h1></div>
    <div className="onboard-description"><p>{s.description}</p></div>
   </div>)}
  </div>
 </div>
}
