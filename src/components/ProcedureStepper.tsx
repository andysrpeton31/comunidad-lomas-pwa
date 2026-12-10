/** Shared, non-interactive progress indicator for sequential municipal procedures. */
export function ProcedureStepper({step,total,title}:{step:number;total:number;title:string}){
 return <><div className="report-progress" style={{gridTemplateColumns:'repeat('+total+',minmax(0,1fr))'}} role="progressbar" aria-label="Progreso del trámite" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step} aria-valuetext={'Paso '+step+' de '+total}>{Array.from({length:total},(_,i)=><span key={i} className={i<step?'filled':''} aria-hidden="true"/>)}</div><div className="report-step-heading"><span>Paso {step} de {total}</span><h1>{title}</h1></div></>
}
