import {Link,Outlet,useNavigate} from 'react-router-dom'
import {useAuthStore} from '../../store/authStore'
import {useCartStore} from '../../store/cartStore'
export function Layout(){
 const {user,logout}=useAuthStore(); const count=useCartStore(s=>s.items.reduce((n,i)=>n+i.cantidad,0)); const nav=useNavigate()
 async function exit(){await logout();nav('/login')}
 return <><header className="topbar"><Link className="brand" to="/">FOOD<span>STORE</span></Link><nav><Link to="/">Catálogo</Link><Link to="/carrito">Carrito ({count})</Link>{user&&<Link to="/mis-pedidos">Mis pedidos</Link>}{user?.role==='admin'&&<Link to="/admin">Administración</Link>}{user?<><span className="muted">{user.full_name}</span><button className="linkbtn" onClick={exit}>Salir</button></>:<><Link to="/login">Ingresar</Link><Link to="/register">Crear cuenta</Link></>}</nav></header><main className="container"><Outlet/></main><footer>Food Store · Sistema de pedidos</footer></>
}
