import {MaterialIcon} from './MaterialIcon'
import { useEffect, useId, useRef, useState, type ReactNode, type ComponentPropsWithRef } from 'react'
import { DropdownSheet, type DropdownOption } from './DropdownSheet'
export function KitIcon({name,size=24}:{name:string;size?:number}){
  return <MaterialIcon className="kit-icon" name={name} size={size}/>
}
export type TextFieldProps=ComponentPropsWithRef<'input'>&{appearance?:'standard'|'embedded'}
export function TextField({appearance='standard',className='',type='text',...props}:TextFieldProps){
 return <input {...props} type={type} className={['text-field',appearance==='embedded'?'text-field-embedded':'',className].filter(Boolean).join(' ')}/>
}
export function Field({label,children,error}:{label:string;children:ReactNode;error?:string}){
  return <label className={'field'+(error?' field-error':'')}><span>{label}</span>{children}{error&&<small className="field-feedback" role="alert">{error}</small>}</label>
}
export function PasswordField({label='Contraseña',value,onChange,placeholder='Ingresar contraseña',disabled=false,error,invalid=false}:{label?:string;value:string;onChange:(v:string)=>void;placeholder?:string;disabled?:boolean;error?:string;invalid?:boolean}){
  const [show,setShow]=useState(false)
  return <Field label={label} error={error}><div className={'password-wrap'+(invalid?' password-invalid':'')}><TextField type={show?'text':'password'} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} autoComplete="off" disabled={disabled} aria-invalid={!!error||invalid}/><button type="button" className="visibility" disabled={disabled} onClick={()=>setShow(v=>!v)} aria-label={show?'Ocultar contraseña':'Mostrar contraseña'}><KitIcon name={!value||show?'eye':'eye-off'}/></button></div></Field>
}
export function Dropdown({label,placeholder='Seleccionar',value,options,onChange,disabled=false,compact=false,error,required=false}:{label:string;placeholder?:string;value:string;options:DropdownOption[];onChange:(v:string)=>void;disabled?:boolean;compact?:boolean;error?:string;required?:boolean}){
  const [open,setOpen]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const id=useId()
  useEffect(()=>{setOpen(false)},[value,disabled])
  function close(){setOpen(false);requestAnimationFrame(()=>{if(trigger.current?.isConnected&&!trigger.current.disabled)trigger.current.focus({preventScroll:true})})}
  return <div className={'kit-dropdown'+(compact?' compact':'')+(error?' field-error':'')}>
    {!compact&&<span className="kit-label" id={id+'-label'}>{label}</span>}
    <button ref={trigger} type="button" className={'kit-control kit-select'+(value?' is-filled':'')+(open?' is-open':'')} disabled={disabled} aria-label={label+': '+(options.find(o=>o.value===value)?.label||placeholder)} aria-invalid={!!error} aria-describedby={error?id+'-error':undefined} aria-expanded={open} aria-haspopup="dialog" aria-controls={open?id+'-sheet':undefined} onClick={()=>{if(!disabled)setOpen(true)}}><span>{options.find(o=>o.value===value)?.label||placeholder}</span><KitIcon name="expand"/></button>
    {required&&<input type="text" hidden tabIndex={-1} aria-hidden="true" value={value} onChange={()=>{}} required disabled={disabled}/>}
    {error&&<small id={id+'-error'} className="field-feedback" role="alert">{error}</small>}
    {open&&!disabled&&<DropdownSheet id={id+'-sheet'} label={label} value={value} options={options} onDismiss={close} onPick={v=>{onChange(v);close()}}/>}
  </div>
}
export function VerificationCode({value,onChange,length,label,error=false}:{value:string;onChange:(v:string)=>void;length:number;label:string;error?:boolean}){
  return <div className={'kit-otp'+(error?' is-error':'')} data-code-length={length} style={{gridTemplateColumns:'repeat('+length+',minmax(0,1fr))'}}><input aria-label={label} aria-invalid={error} autoComplete="one-time-code" inputMode="numeric" maxLength={length} value={value} onChange={e=>onChange(e.target.value.replace(/\D/g,'').slice(0,length))}/>{Array.from({length},(_,i)=><span key={i} className={value[i]?'filled':i===value.length?'next':''} aria-hidden="true">{value[i]||''}</span>)}</div>
}
export function PasswordStrength({checks,requirements}:{checks:boolean[];requirements:string[]}){
  const complete=checks.every(Boolean)
  return <div className={'kit-strength'+(complete?' complete':'')}><div className="kit-strength-bars">{checks.map((ok,i)=><span key={i} className={ok?'valid':''}/>)}</div><strong>{complete?'Tu contraseña cumple los requisitos':'Requisitos para una contraseña segura'}</strong><ul>{requirements.map((t,i)=><li key={t} className={checks[i]?'valid':''}><MaterialIcon name={checks[i]?'check':'close'} style={{color:checks[i]?'var(--kit-success)':'var(--kit-error)'}}/>{t}</li>)}</ul></div>
}

/** Local-only helper: fills the current step, never submits or navigates. */
export function DevAutofill({onFill,disabled=false}:{onFill:()=>void;disabled?:boolean}){return <button type="button" className="dev-autofill" onClick={onFill} disabled={disabled}><MaterialIcon name="code" size={16}/>DEV · Autocompletar</button>}

/** Same switch presentation used in the activity filter and castration flows. */
export function KitSwitch({label,checked,onChange,controls,disabled=false}:{label:string;checked:boolean;onChange:(value:boolean)=>void;controls?:string;disabled?:boolean}){
 return <button className="castration-switch" type="button" role="switch" aria-label={label} aria-checked={checked} aria-controls={controls} disabled={disabled} onClick={()=>onChange(!checked)}><span/></button>
}

/** Shared resizable multiline field, using the same grip as Reportes vecinales. */
export function ResizableTextarea({className='',...props}:ComponentPropsWithRef<'textarea'>){
 const minHeight=Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--control-height'))||56
 const [height,setHeight]=useState(minHeight)
 const start=useRef<{y:number;height:number}|null>(null)
 const clamp=(n:number)=>Math.max(minHeight,Math.min(640,n))
 return <div className="report-textarea-wrap"><textarea {...props} className={'report-textarea '+className} style={{...props.style,height,minHeight}}/><button type="button" className="report-textarea-grip" aria-label="Ajustar altura de la descripción" onPointerDown={e=>{if(e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);start.current={y:e.clientY,height}}} onPointerMove={e=>{if(start.current)setHeight(clamp(start.current.height+e.clientY-start.current.y))}} onPointerUp={()=>{start.current=null}} onPointerCancel={()=>{start.current=null}} onLostPointerCapture={()=>{start.current=null}} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setHeight(h=>clamp(h+(e.key==='ArrowDown'?24:-24)))}}}><MaterialIcon name="drag_handle" size={24}/></button></div>
}
