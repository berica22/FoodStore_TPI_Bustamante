from fastapi import APIRouter, Depends, HTTPException
from app.core.deps import require_role
from app.modules.productos.service import ProductoService
from app.modules.productos.schemas import *
router=APIRouter(prefix="/productos",tags=["Productos"])
def service():return ProductoService()
def handle(e):
    m=str(e); raise HTTPException(404 if "no encontrada" in m or "no encontrado" in m else 400,m)
@router.get("",response_model=ProductosPaginados)
def listar(skip:int=0,limit:int=20,search:str|None=None,categoria_id:int|None=None,disponible:bool|None=None,s=Depends(service)):
    if limit>100: raise HTTPException(422,"limit máximo 100")
    return s.listar(skip,limit,search,categoria_id,disponible)
@router.get("/{id}",response_model=ProductoRead)
def obtener(id:int,s=Depends(service)):
    p=s.listar(0,100).items
    found=next((x for x in p if x.id==id),None)
    if not found: raise HTTPException(404,"Producto no encontrado")
    return found
@router.post("",response_model=ProductoRead,status_code=201)
def crear(data:ProductoCreate,s=Depends(service),admin=Depends(require_role("admin"))):
    try:return s.crear(data)
    except ValueError as e:handle(e)
@router.put("/{id}",response_model=ProductoRead)
def actualizar(id:int,data:ProductoUpdate,s=Depends(service),admin=Depends(require_role("admin"))):
    try:return s.actualizar(id,data)
    except ValueError as e:handle(e)
@router.patch("/{id}/stock",response_model=ProductoRead)
def stock(id:int,data:ProductoStockUpdate,s=Depends(service),admin=Depends(require_role("admin"))):
    try:return s.stock(id,data)
    except ValueError as e:handle(e)
@router.delete("/{id}",status_code=204)
def eliminar(id:int,s=Depends(service),admin=Depends(require_role("admin"))):
    try:s.eliminar(id)
    except ValueError as e:handle(e)
