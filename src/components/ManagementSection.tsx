import type {ReactNode} from 'react'
export function ManagementSection({title,children,className=''}:{title:string;children:ReactNode;className?:string}){return <section className="management-section"><h2>{title}</h2><div className={'management-card '+className}>{children}</div></section>}
