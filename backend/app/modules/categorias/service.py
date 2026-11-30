from sqlmodel import select
from app.modules.categorias.models import Categoria
from app.modules.categorias.schemas import CategoriaCreate, CategoriaUpdate, CategoriaRead
from app.modules.categorias.unit_of_work import CategoriaUnitOfWork
class CategoriaService:
    def __init__(self, uow=CategoriaUnitOfWork): self.uow = uow
    def listar(self):
        with self.uow() as u:
            rows = u.session.exec(select(Categoria).where(Categoria.activo == True)).all()
            return [CategoriaRead.model_validate(x) for x in rows]
    def obtener(self, id):
        with self.uow() as u:
            x = u.categorias.get_by_id(id)
            if not x or not x.activo: raise ValueError("Categoría no encontrada")
            return CategoriaRead.model_validate(x)
    def crear(self, data: CategoriaCreate):
        with self.uow() as u:
            if u.session.exec(select(Categoria).where(Categoria.nombre == data.nombre)).first():
                raise ValueError("El nombre de categoría ya existe")
            x = Categoria(**data.model_dump()); u.categorias.add(x)
            return CategoriaRead.model_validate(x)
    def actualizar(self, id, data: CategoriaUpdate):
        with self.uow() as u:
            x=u.categorias.get_by_id(id)
            if not x or not x.activo: raise ValueError("Categoría no encontrada")
            for k,v in data.model_dump(exclude_unset=True).items():
                if v is not None: setattr(x,k,v)
            u.session.add(x); u.session.flush()
            return CategoriaRead.model_validate(x)
    def eliminar(self,id):
        with self.uow() as u:
            x=u.categorias.get_by_id(id)
            if not x or not x.activo: raise ValueError("Categoría no encontrada")
            x.activo=False; u.session.add(x)
