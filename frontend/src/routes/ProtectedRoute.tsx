import {Navigate,Outlet} from 'react-router-dom'
import {useAuthStore} from '../store/authStore'
export function ProtectedRoute({admin=false}:{admin?:boolean}){
 const {user,loading}=useAuthStore()
 if(loading)return <p className="muted">Verificando sesión...</p>
 if(!user)return <Navigate to="/login" replace/>
 if(admin&&user.role!=='admin')return <Navigate to="/unauthorized" replace/>
 return <Outlet/>
}
