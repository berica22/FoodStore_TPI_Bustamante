import {useEffect} from 'react'
import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom'
import {Layout} from './shared/layout/Layout'
import {ProtectedRoute} from './routes/ProtectedRoute'
import {LoginPage,RegisterPage} from './features/auth/AuthPages'
import {CatalogPage} from './features/products/ProductPages'
import {CartPage,CheckoutPage,MyOrdersPage} from './features/orders/OrderPages'
import {AdminPage} from './features/admin/AdminPages'
import {useAuthStore} from './store/authStore'
export default function App(){
 const check=useAuthStore(s=>s.checkSession)
 useEffect(()=>{check();const handler=()=>useAuthStore.getState().setUser(null);window.addEventListener('session-expired',handler);return()=>window.removeEventListener('session-expired',handler)},[check])
 return <BrowserRouter><Routes><Route element={<Layout/>}><Route index element={<CatalogPage/>}/><Route path="/login" element={<LoginPage/>}/><Route path="/register" element={<RegisterPage/>}/><Route path="/carrito" element={<CartPage/>}/><Route path="/unauthorized" element={<h1>Acceso no autorizado</h1>}/><Route element={<ProtectedRoute/>}><Route path="/checkout" element={<CheckoutPage/>}/><Route path="/mis-pedidos" element={<MyOrdersPage/>}/></Route><Route element={<ProtectedRoute admin/>}><Route path="/admin" element={<AdminPage/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes></BrowserRouter>
}
