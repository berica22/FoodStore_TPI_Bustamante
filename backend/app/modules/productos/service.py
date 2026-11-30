from sqlmodel import select, col
from app.modules.productos.models import Producto
from app.modules.categorias.models import Categoria
from app.modules.productos.schemas import *
from app.modules.productos.unit_of_work import ProductoUnitOfWork
class ProductoService:
    def __init__(self,uow=ProductoUnitOfWork): self.uow=uow
    def listar(self,skip=0,limit=20,search=None,categoria_id=None,disponible=None):
        with self.uow() as u:
            q=select(Producto).where(Producto.activo==True)
            if search: q=q.where(col(Producto.nombre).ilike(f"%{search}%"))
            if categoria_id: q=q.where(Producto.categoria_id==categoria_id)
            if disponible is not None: q=q.where(Producto.disponible==disponible)
            total=len(u.session.exec(q).all())
            rows=u.session.exec(q.offset(skip).limit(limit)).all()
            result=[]
            for p in rows:
                u.session.refresh(p)
                result.append(ProductoRead.model_validate({**p.model_dump(),"categoria":p.categoria}))
            return ProductosPaginados(total=total,items=result)
    def crear(self,data):
        with self.uow() as u:
            c=u.session.get(Categoria,data.categoria_id)
            if not c or not c.activo: raise ValueError("Categoría no encontrada")
            p=Producto(**data.model_dump()); u.productos.add(p)
            return ProductoRead.model_validate({**p.model_dump(),"categoria":c})
    def actualizar(self,id,data):
        with self.uow() as u:
            p=u.productos.get_by_id(id)
            if not p or not p.activo: raise ValueError("Producto no encontrado")
            changes=data.model_dump(exclude_unset=True)
            if "categoria_id" in changes:
                c=u.session.get(Categoria,changes["categoria_id"])
                if not c or not c.activo: raise ValueError("Categoría no encontrada")
            for k,v in changes.items():
                if v is not None: setattr(p,k,v)
            u.session.add(p); u.session.flush()
            return ProductoRead.model_validate({**p.model_dump(),"categoria":p.categoria})
    def stock(self,id,data):
        with self.uow() as u:
            p=u.productos.get_by_id(id)
            if not p or not p.activo: raise ValueError("Producto no encontrado")
            p.stock=data.stock; p.disponible=data.disponible; u.session.add(p); u.session.flush()
            return ProductoRead.model_validate({**p.model_dump(),"categoria":p.categoria})
    def eliminar(self,id):
        with self.uow() as u:
            p=u.productos.get_by_id(id)
            if not p or not p.activo: raise ValueError("Producto no encontrado")
            p.activo=False; u.session.add(p)
