import {create} from 'zustand'
import {persist} from 'zustand/middleware'
import type {Product} from '../types'
type CartItem={producto_id:number;nombre:string;precio_unitario:number;cantidad:number;imagen_url:string|null}
type CartState={items:CartItem[];add:(p:Product)=>void;remove:(id:number)=>void;quantity:(id:number,n:number)=>void;clear:()=>void;total:()=>number}
export const useCartStore=create<CartState>()(persist((set,get)=>({
 items:[],
 add:(p)=>set(s=>{const found=s.items.find(i=>i.producto_id===p.id);return {items:found?s.items.map(i=>i.producto_id===p.id?{...i,cantidad:i.cantidad+1}:i):[...s.items,{producto_id:p.id,nombre:p.nombre,precio_unitario:p.precio_base,cantidad:1,imagen_url:p.imagen_url}]}}),
 remove:(id)=>set(s=>({items:s.items.filter(i=>i.producto_id!==id)})),
 quantity:(id,n)=>set(s=>({items:s.items.map(i=>i.producto_id===id?{...i,cantidad:Math.max(1,n)}:i)})),
 clear:()=>set({items:[]}),
 total:()=>get().items.reduce((a,i)=>a+i.precio_unitario*i.cantidad,0)
}),{name:'foodstore-cart'}))
