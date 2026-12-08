import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { DropdownSheet, type DropdownOption } from './DropdownSheet'
export function KitIcon({name,size=24}:{name:string;size?:number}){
  return <img className="kit-icon" src={import.meta.env.BASE_URL+'ui-kit/'+name+'.png'} width={size} height={size} alt="" aria-hidden="true"/>
}
export function Field({label,children,error}:{label:string;children:ReactNode;error?:string}){
  return <label className={'field'+(error?' field-error':'')}><span>{label}</span>{children}{error&&<small className="field-feedback" role="alert">{error}</small>}</label>
}
export function PasswordField({label='Contraseña',value,onChange,placeholder='Ingresar contraseña',disabled=false,error,invalid=false}:{label?:string;value:string;onChange:(v:string)=>void;placeholder?:string;disabled?:boolean;error?:string;invalid?:boolean}){
  const [show,setShow]=useState(false)
  return <Field label={label} error={error}><div className={'password-wrap'+(invalid?' password-invalid':'')}><input type={show?'text':'password'} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} autoComplete="off" disabled={disabled} aria-invalid={!!error||invalid}/><button type="button" className="visibility" disabled={disabled} onClick={()=>setShow(v=>!v)} aria-label={show?'Ocultar contraseña':'Mostrar contraseña'}><KitIcon name={!value||show?'eye':'eye-off'}/></button></div></Field>
}
export function Dropdown({label,placeholder='Seleccionar',value,options,onChange,disabled=false,compact=false}:{label:string;placeholder?:string;value:string;options:DropdownOption[];onChange:(v:string)=>void;disabled?:boolean;compact?:boolean}){
  const [open,setOpen]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const id=useId()
  useEffect(()=>{setOpen(false)},[value,disabled])
  function close(){setOpen(false);requestAnimationFrame(()=>{if(trigger.current?.isConnected&&!trigger.current.disabled)trigger.current.focus({preventScroll:true})})}
  return <div className={'kit-dropdown'+(compact?' compact':'')}>
    {!compact&&<span className="kit-label" id={id+'-label'}>{label}</span>}
    <button ref={trigger} type="button" className={'kit-control kit-select'+(value?' is-filled':'')+(open?' is-open':'')} disabled={disabled} aria-label={label+': '+(options.find(o=>o.value===value)?.label||placeholder)} aria-expanded={open} aria-haspopup="dialog" aria-controls={open?id+'-sheet':undefined} onClick={()=>{if(!disabled)setOpen(true)}}><span>{options.find(o=>o.value===value)?.label||placeholder}</span><KitIcon name="expand"/></button>
    {open&&!disabled&&<DropdownSheet id={id+'-sheet'} label={label} value={value} options={options} onDismiss={close} onPick={v=>{onChange(v);close()}}/>}
  </div>
}
export function VerificationCode({value,onChange,length,label,error=false}:{value:string;onChange:(v:string)=>void;length:number;label:string;error?:boolean}){
  return <div className={'kit-otp'+(error?' is-error':'')} style={{gridTemplateColumns:'repeat('+length+',minmax(0,1fr))'}}><input aria-label={label} aria-invalid={error} autoComplete="one-time-code" inputMode="numeric" maxLength={length} value={value} onChange={e=>onChange(e.target.value.replace(/\D/g,'').slice(0,length))}/>{Array.from({length},(_,i)=><span key={i} className={value[i]?'filled':i===value.length?'next':''} aria-hidden="true">{value[i]||''}</span>)}</div>
}
export function PasswordStrength({checks,requirements}:{checks:boolean[];requirements:string[]}){
  const complete=checks.every(Boolean)
  return <div className={'kit-strength'+(complete?' complete':'')}><div className="kit-strength-bars">{checks.map((ok,i)=><span key={i} className={ok?'valid':''}/>)}</div><strong>{complete?'Tu contraseña cumple los requisitos':'Requisitos para una contraseña segura'}</strong><ul>{requirements.map((t,i)=><li key={t} className={checks[i]?'valid':''}><img src={import.meta.env.BASE_URL+'profile/'+(checks[i]?'check':'close')+'.png'} width={24} height={24} alt=""/>{t}</li>)}</ul></div>
}
