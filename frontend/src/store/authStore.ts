import {create} from 'zustand'
import {persist} from 'zustand/middleware'
import {api} from '../shared/api/client'
import type {User} from '../types'
type AuthState={user:User|null;loading:boolean;setUser:(u:User|null)=>void;checkSession:()=>Promise<void>;logout:()=>Promise<void>}
export const useAuthStore=create<AuthState>()(persist((set)=>({
 user:null,loading:true,setUser:(user)=>set({user}),
 checkSession:async()=>{try{const {data}=await api.get<User>('/auth/me');set({user:data,loading:false})}catch{set({user:null,loading:false})}},
 logout:async()=>{try{await api.post('/auth/logout')}finally{set({user:null})}}
}),{name:'foodstore-auth',partialize:(s)=>({user:s.user}) as AuthState}))
