from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.core.deps import get_session, require_role
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UserPublic
router=APIRouter(prefix="/admin/usuarios",tags=["Usuarios"])
@router.get("",response_model=list[UserPublic])
def listar(session:Session=Depends(get_session),admin=Depends(require_role("admin"))):
    return session.exec(select(Usuario)).all()
@router.post("/{id}/activar",response_model=UserPublic)
def activar(id:int,session:Session=Depends(get_session),admin=Depends(require_role("admin"))):
    u=session.get(Usuario,id)
    if not u: raise HTTPException(404,"Usuario no encontrado")
    u.disabled=False; session.add(u); session.commit(); session.refresh(u); return u
@router.post("/{id}/desactivar",response_model=UserPublic)
def desactivar(id:int,session:Session=Depends(get_session),admin=Depends(require_role("admin"))):
    u=session.get(Usuario,id)
    if not u: raise HTTPException(404,"Usuario no encontrado")
    if u.id==admin.id: raise HTTPException(400,"No puede desactivarse a sí mismo")
    u.disabled=True; session.add(u); session.commit(); session.refresh(u); return u
