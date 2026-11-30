import axios from 'axios'
export const api = axios.create({baseURL:import.meta.env.VITE_API_URL,withCredentials:true})
api.interceptors.response.use(r=>r,err=>{
  if(err.response?.status===401 && !String(err.config?.url).includes('/auth/token') && !String(err.config?.url).includes('/auth/me')){
    window.dispatchEvent(new Event('session-expired'))
  }
  return Promise.reject(err)
})
