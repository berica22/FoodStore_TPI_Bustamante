import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {useState} from 'react'
import {api} from '../../shared/api/client'
import {Card,Button,Empty} from '../../shared/ui'
import type {Category,Product,Order,User} from '../../types'
export function AdminPage(){
 const qc=useQueryClient();const [name,setName]=useState('');const [desc,setDesc]=useState('')
 const cats=useQuery({queryKey:['admin-cats'],queryFn:async()=>(await api.get<Category[]>('/categorias')).data})
 const products=useQuery({queryKey:['admin-products'],queryFn:async()=>(await api.get<{items:Product[]}>('/productos',{params:{limit:100}})).data})
 const orders=useQuery({queryKey:['admin-orders'],queryFn:async()=>(await api.get<{items:Order[]}>('/pedidos',{params:{limit:100}})).data})
 const users=useQuery({queryKey:['admin-users'],queryFn:async()=>(await api.get<User[]>('/admin/usuarios')).data})
 const summary=useQuery({queryKey:['summary'],queryFn:async()=>(await api.get('/pedidos/resumen')).data})
 const addCat=useMutation({mutationFn:()=>api.post('/categorias',{nombre:name,descripcion:desc}),onSuccess:()=>{setName('');setDesc('');qc.invalidateQueries()}})
 const addProduct=useMutation({mutationFn:(p:Partial<Product>)=>api.post('/productos',p),onSuccess:()=>qc.invalidateQueries()})
 const updateOrder=useMutation({mutationFn:({id,estado}:{id:number,estado:string})=>api.patch(`/pedidos/${id}/estado`,{estado}),onSuccess:()=>qc.invalidateQueries()})
 const toggleUser=useMutation({mutationFn:({id,disabled}:{id:number,disabled:boolean})=>api.post(`/admin/usuarios/${id}/${disabled?'desactivar':'activar'}`),onSuccess:()=>qc.invalidateQueries()})
 const [p,setP]=useState({nombre:'',descripcion:'',categoria_id:0,precio_base:0,stock:0,disponible:true})
 return <><h1>Panel de administración</h1><div className="stats">{Object.entries(summary.data||{}).map(([k,v])=><Card key={k}><small>{k.replaceAll('_',' ')}</small><h2>{String(v)}</h2></Card>)}</div>
 <section><h2>Categorías</h2><Card><form className="inline-form" onSubmit={e=>{e.preventDefault();addCat.mutate()}}><input placeholder="Nombre" required value={name} onChange={e=>setName(e.target.value)}/><input placeholder="Descripción" value={desc} onChange={e=>setDesc(e.target.value)}/><Button>Crear categoría</Button></form>{cats.data?.map(c=><p key={c.id}>{c.nombre} — {c.descripcion}</p>)}</Card></section>
 <section><h2>Productos</h2><Card><form className="admin-form" onSubmit={e=>{e.preventDefault();addProduct.mutate(p)}}><input placeholder="Nombre" required value={p.nombre} onChange={e=>setP({...p,nombre:e.target.value})}/><input placeholder="Descripción" value={p.descripcion} onChange={e=>setP({...p,descripcion:e.target.value})}/><select required value={p.categoria_id} onChange={e=>setP({...p,categoria_id:Number(e.target.value)})}><option value={0}>Categoría</option>{cats.data?.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select><input type="number" min="0" placeholder="Precio" value={p.precio_base} onChange={e=>setP({...p,precio_base:Number(e.target.value)})}/><input type="number" min="0" placeholder="Stock" value={p.stock} onChange={e=>setP({...p,stock:Number(e.target.value)})}/><Button>Crear producto</Button></form><div className="table-wrap"><table><thead><tr><th>Producto</th><th>Precio</th><th>Stock</th><th>Estado</th></tr></thead><tbody>{products.data?.items.map(x=><tr key={x.id}><td>{x.nombre}</td><td>${x.precio_base}</td><td>{x.stock}</td><td>{x.disponible?'Disponible':'No disponible'}</td></tr>)}</tbody></table></div></Card></section>
 <section><h2>Pedidos</h2>{orders.data?.items.map(o=><Card key={o.id}><div className="row-between"><b>Pedido #{o.id} · ${o.total}</b><span>{o.estado}</span></div><select value={o.estado} onChange={e=>updateOrder.mutate({id:o.id,estado:e.target.value})}><option value="PENDIENTE">PENDIENTE</option><option value="EN_PREPARACION">EN_PREPARACION</option><option value="ENTREGADO">ENTREGADO</option><option value="CANCELADO">CANCELADO</option></select></Card>)}</section>
 <section><h2>Usuarios</h2><Card><div className="table-wrap"><table><thead><tr><th>Usuario</th><th>Email</th><th>Rol</th><th>Estado</th><th>Acción</th></tr></thead><tbody>{users.data?.map(u=><tr key={u.id}><td>{u.username}</td><td>{u.email}</td><td>{u.role}</td><td>{u.disabled?'Desactivado':'Activo'}</td><td><Button onClick={()=>toggleUser.mutate({id:u.id,disabled:!u.disabled})}>{u.disabled?'Activar':'Desactivar'}</Button></td></tr>)}</tbody></table></div></Card></section>
 </>
}
