export type Role='user'|'admin'
export interface User {id:number;username:string;full_name:string;email:string;role:Role;disabled:boolean;created_at:string}
export interface Category {id:number;nombre:string;descripcion:string|null;activo:boolean}
export interface Product {id:number;categoria_id:number;nombre:string;descripcion:string|null;precio_base:number;imagen_url:string|null;stock:number;disponible:boolean;activo:boolean;categoria?:Category|null}
export interface ProductPage {total:number;items:Product[]}
export type OrderState='PENDIENTE'|'EN_PREPARACION'|'ENTREGADO'|'CANCELADO'
export interface OrderLine {producto_id:number;nombre_producto:string;precio_unitario:number;cantidad:number;subtotal:number}
export interface Order {id:number;usuario_id:number;estado:OrderState;forma_pago:string;direccion_entrega:string;notas:string|null;total:number;items:OrderLine[]}
