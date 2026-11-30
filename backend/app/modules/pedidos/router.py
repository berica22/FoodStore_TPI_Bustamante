from fastapi import APIRouter, Depends, HTTPException
from app.core.deps import get_current_active_user, require_role
from app.modules.pedidos.service import PedidoService
from app.modules.pedidos.schemas import *
router=APIRouter(prefix="/pedidos",tags=["Pedidos"])
def service():return PedidoService()
def convert(e):
    m=str(e)
    raise HTTPException(403 if isinstance(e,PermissionError) else 404 if isinstance(e,LookupError) else 400,m)
@router.post("",response_model=PedidoRead,status_code=201)
def crear(data:PedidoCreate,s=Depends(service),user=Depends(get_current_active_user)):
    try:return s.crear(data,user)
    except (ValueError,LookupError) as e:convert(e)
@router.get("")
def listar(skip:int=0,limit:int=20,estado:str|None=None,s=Depends(service),user=Depends(get_current_active_user)):
    return s.listar(user,skip,limit,estado)
@router.get("/resumen",response_model=ResumenPedidos)
def resumen(s=Depends(service),admin=Depends(require_role("admin"))):return s.resumen()
@router.get("/{id}",response_model=PedidoRead)
def detalle(id:int,s=Depends(service),user=Depends(get_current_active_user)):
    try:return s.detalle(id,user)
    except (ValueError,LookupError,PermissionError) as e:convert(e)
@router.patch("/{id}/estado",response_model=PedidoRead)
def estado(id:int,data:CambioEstado,s=Depends(service),admin=Depends(require_role("admin"))):
    try:return s.cambiar_estado(id,data.estado)
    except (ValueError,LookupError) as e:convert(e)
@router.patch("/{id}/cancelar",response_model=PedidoRead)
def cancelar(id:int,s=Depends(service),user=Depends(get_current_active_user)):
    try:return s.cancelar_propio(id,user)
    except (ValueError,LookupError,PermissionError) as e:convert(e)
