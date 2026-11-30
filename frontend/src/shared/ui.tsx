import type {ReactNode,ButtonHTMLAttributes} from 'react'
export function Button({children,...props}:ButtonHTMLAttributes<HTMLButtonElement>){return <button className="btn" {...props}>{children}</button>}
export function Card({children}: {children:ReactNode}){return <section className="card">{children}</section>}
export function Badge({children}: {children:ReactNode}){return <span className="badge">{children}</span>}
export function Spinner(){return <p className="muted">Cargando...</p>}
export function Empty({children}: {children:ReactNode}){return <p className="empty">{children}</p>}
