import {useState} from 'react'
import {useNavigate,Link} from 'react-router-dom'
import {api} from '../../shared/api/client'
import {useAuthStore} from '../../store/authStore'
import {Card,Button} from '../../shared/ui'
export function LoginPage(){
 const [username,setUsername]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');const nav=useNavigate();const check=useAuthStore(s=>s.checkSession)
 async function submit(e:React.FormEvent){e.preventDefault();setError('');try{const body=new URLSearchParams({username,password});await api.post('/auth/token',body,{headers:{'Content-Type':'application/x-www-form-urlencoded'}});await check();nav('/')}catch(err:unknown){const e=err as {response?:{data?:{detail?:string}}};setError(e.response?.data?.detail||'No se pudo iniciar sesión')}}
 return <div className="auth-wrap"><Card><h1>Bienvenida/o</h1><p className="muted">Ingresá a tu cuenta Food Store</p><form onSubmit={submit}><label>Usuario<input required value={username} onChange={e=>setUsername(e.target.value)}/></label><label>Contraseña<input required type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<p className="error">{error}</p>}<Button type="submit">Ingresar</Button></form><p>¿No tenés cuenta? <Link to="/register">Registrate</Link></p></Card></div>
}
export function RegisterPage(){
 const [form,setForm]=useState({username:'',full_name:'',email:'',password:''});const [error,setError]=useState('');const nav=useNavigate()
 async function submit(e:React.FormEvent){e.preventDefault();try{await api.post('/auth/register',form);nav('/login')}catch(err:unknown){const e=err as {response?:{data?:{detail?:string}}};setError(e.response?.data?.detail||'No se pudo registrar')}}
 return <div className="auth-wrap"><Card><h1>Crear cuenta</h1><form onSubmit={submit}>{(['username','full_name','email','password'] as const).map(k=><label key={k}>{({username:'Usuario',full_name:'Nombre completo',email:'Correo electrónico',password:'Contraseña'})[k]}<input required type={k==='password'?'password':k==='email'?'email':'text'} minLength={k==='password'?8:undefined} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}{error&&<p className="error">{error}</p>}<Button type="submit">Registrarme</Button></form><p>¿Ya tenés cuenta? <Link to="/login">Ingresar</Link></p></Card></div>
}
