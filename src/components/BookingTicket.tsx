import {useRef,useState,useLayoutEffect,type ReactNode} from 'react'
import {ExplorationIcon} from './ExplorationIcon'
function ticketOutline(width:number,height:number){
  const left=.5,right=width-.5,top=.5,bottom=height-.5,peak=height-16,radius=15.5,k=radius*2/3
  let path=`M ${left+radius} ${top} H ${right-radius} C ${right-radius+k} ${top} ${right} ${top+radius-k} ${right} ${top+radius} V ${bottom}`
  for(let i=21;i>=1;i--)path+=` L ${width*i/22} ${i%2?peak:bottom}`
  return path+` L ${left} ${bottom} V ${top+radius} C ${left} ${top+radius-k} ${left+radius-k} ${top} ${left+radius} ${top} Z`
}
export function BookingTicketFrame({children,confirmed=false,className=''}:{children:ReactNode;confirmed?:boolean;className?:string}){
  const ticketRef=useRef<HTMLDivElement>(null)
  const [size,setSize]=useState({width:352,height:347})
  useLayoutEffect(()=>{
    const el=ticketRef.current
    if(!el)return
    const measure=()=>{const {width,height}=el.getBoundingClientRect();if(width>32&&height>32)setSize(old=>old.width===width&&old.height===height?old:{width,height})}
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(el)
    return ()=>observer.disconnect()
  },[])
  return <div ref={ticketRef} className={'booking-ticket'+(confirmed?' booking-ticket-confirmed':'')+(className?' '+className:'')}>
    <svg className="booking-ticket-outline" viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d={ticketOutline(size.width,size.height)} fill="#fff" stroke="currentColor" strokeWidth="1" strokeLinejoin="miter" vectorEffect="non-scaling-stroke"/></svg>
    <div className="booking-ticket-body">{children}</div>
  </div>
}
export function BookingTicket({title,time,items,confirmed=false}:{title:string;time:string;items:string[][];confirmed?:boolean}){
 return <BookingTicketFrame confirmed={confirmed}><header className="booking-ticket-title"><span>{title}</span><strong>{time}</strong></header><div className="booking-ticket-perforation" aria-hidden="true"/><div className="booking-ticket-data">{items.map(([icon,label,value])=><div key={icon}><ExplorationIcon name={icon}/><span>{label==='TIPO DE JUEGO'?<>TIPO DE<br/>JUEGO</>:label}</span><strong>{value}</strong></div>)}</div></BookingTicketFrame>
}
