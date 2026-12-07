import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
export function KitIcon({name,size=24}:{name:string;size?:number}){
  return <img className="kit-icon" src={import.meta.env.BASE_URL+'ui-kit/'+name+'.png'} width={size} height={size} alt="" aria-hidden="true"/>
}
export function Field({label,children,error}:{label:string;children:ReactNode;error?:string}){
  return <label className={'field'+(error?' field-error':'')}><span>{label}</span>{children}{error&&<small className="field-feedback" role="alert">{error}</small>}</label>
}
export function PasswordField({label='Contraseña',value,onChange,placeholder='Ingresar contraseña',disabled=false,error}:{label?:string;value:string;onChange:(v:string)=>void;placeholder?:string;disabled?:boolean;error?:string}){
  const [show,setShow]=useState(false)
  return <Field label={label} error={error}><div className="password-wrap"><input type={show?'text':'password'} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} autoComplete="off" disabled={disabled} aria-invalid={!!error}/><button type="button" className="visibility" disabled={disabled} onClick={()=>setShow(v=>!v)} aria-label={show?'Ocultar contraseña':'Mostrar contraseña'}><KitIcon name={show?'eye-off':'eye'}/></button></div></Field>
}
export function Dropdown({label,placeholder='Seleccionar',value,options,onChange,disabled=false,compact=false}:{label:string;placeholder?:string;value:string;options:{value:string;label:string;disabled?:boolean}[];onChange:(v:string)=>void;disabled?:boolean;compact?:boolean}){
  const [open,setOpen]=useState(false)
  const [cursor,setCursor]=useState(-1)
  const ref=useRef<HTMLDivElement>(null)
  const trigger=useRef<HTMLButtonElement>(null)
  const id=useId()
  const available=options.map((o,i)=>o.disabled?-1:i).filter(i=>i>=0)
  useEffect(()=>{setOpen(false)},[value,disabled])
  useEffect(()=>{if(!open)return;const close=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close)},[open])
  function toggle(){if(disabled)return;setCursor(options.findIndex(o=>o.value===value&&!o.disabled));setOpen(o=>!o)}
  function pick(i:number){const o=options[i];if(o&&!o.disabled){onChange(o.value);setOpen(false);trigger.current?.focus()}}
  return <div ref={ref} className={'kit-dropdown'+(compact?' compact':'')} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}} onKeyDown={e=>{
    if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();setOpen(false);trigger.current?.focus()}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setOpen(true);setCursor(i=>{const pos=available.indexOf(i);return available[Math.max(0,Math.min(available.length-1,pos+(e.key==='ArrowDown'?1:-1)))]??-1})}
    else if(open&&(e.key==='Enter'||e.key===' ')&&cursor>=0){e.preventDefault();pick(cursor)}
  }}>
    {!compact&&<span className="kit-label" id={id+'-label'}>{label}</span>}
    <button ref={trigger} type="button" className={'kit-control kit-select'+(value?' is-filled':'')+(open?' is-open':'')} disabled={disabled} aria-label={label+': '+(options.find(o=>o.value===value)?.label||placeholder)} aria-expanded={open} aria-haspopup="listbox" aria-controls={id+'-options'} onClick={toggle}><span>{options.find(o=>o.value===value)?.label||placeholder}</span><KitIcon name="expand"/></button>
    {open&&<div id={id+'-options'} role="listbox" aria-label={label} className="kit-options">{options.map((o,i)=><button key={o.value} type="button" role="option" aria-selected={o.value===value} disabled={o.disabled} className={cursor===i?'highlight':''} onClick={()=>pick(i)}>{o.label}</button>)}</div>}
  </div>
}
export function VerificationCode({value,onChange,length,label,error=false}:{value:string;onChange:(v:string)=>void;length:number;label:string;error?:boolean}){
  return <div className={'kit-otp'+(error?' is-error':'')} style={{gridTemplateColumns:'repeat('+length+',minmax(0,1fr))'}}><input aria-label={label} aria-invalid={error} autoComplete="one-time-code" inputMode="numeric" maxLength={length} value={value} onChange={e=>onChange(e.target.value.replace(/\D/g,'').slice(0,length))}/>{Array.from({length},(_,i)=><span key={i} className={value[i]?'filled':i===value.length?'next':''} aria-hidden="true">{value[i]||''}</span>)}</div>
}
export function PasswordStrength({checks,requirements}:{checks:boolean[];requirements:string[]}){
  const complete=checks.every(Boolean)
  return <div className={'kit-strength'+(complete?' complete':'')}><div className="kit-strength-bars">{checks.map((ok,i)=><span key={i} className={ok?'valid':''}/>)}</div><strong>{complete?'Tu contraseña cumple los requisitos':'Requisitos para una contraseña segura'}</strong><ul>{requirements.map((t,i)=><li key={t} className={checks[i]?'valid':''}><img src={import.meta.env.BASE_URL+'profile/'+(checks[i]?'check':'close')+'.png'} width={24} height={24} alt=""/>{t}</li>)}</ul></div>
}
