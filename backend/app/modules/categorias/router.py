from fastapi import APIRouter, Depends, HTTPException
from app.core.deps import require_role
from app.modules.categorias.service import CategoriaService
from app.modules.categorias.schemas import *
router=APIRouter(prefix="/categorias",tags=["Categorías"])
def service(): return CategoriaService()
def err(e):
    msg=str(e); raise HTTPException(409 if "ya existe" in msg else 404 if "no encontrada" in msg else 400,msg)
@router.get("",response_model=list[CategoriaRead])
def listar(s=Depends(service)): return s.listar()
@router.get("/{id}",response_model=CategoriaRead)
def obtener(id:int,s=Depends(service)):
    try:return s.obtener(id)
    except ValueError as e:err(e)
@router.post("",response_model=CategoriaRead,status_code=201)
def crear(data:CategoriaCreate,s=Depends(service),admin=Depends(require_role("admin"))):
    try:return s.crear(data)
    except ValueError as e:err(e)
@router.put("/{id}",response_model=CategoriaRead)
def actualizar(id:int,data:CategoriaUpdate,s=Depends(service),admin=Depends(require_role("admin"))):
    try:return s.actualizar(id,data)
    except ValueError as e:err(e)
@router.delete("/{id}",status_code=204)
def eliminar(id:int,s=Depends(service),admin=Depends(require_role("admin"))):
    try:s.eliminar(id)
    except ValueError as e:err(e)
