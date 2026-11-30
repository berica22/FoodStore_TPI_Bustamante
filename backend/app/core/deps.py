from fastapi import Depends, HTTPException, Request
from app.core.security import decode_access_token
from app.core.database import session_factory
from sqlmodel import Session
from app.modules.usuarios.models import Usuario

def get_session():
    with session_factory() as session:
        yield session

def get_current_user(request: Request, session: Session = Depends(get_session)):
    token = request.cookies.get("access_token")
    payload = decode_access_token(token) if token else None
    if not payload or not payload.get("sub"):
        raise HTTPException(status_code=401, detail="Sesión no válida")
    user = session.get(Usuario, int(payload["sub"]))
    if not user:
        raise HTTPException(status_code=404, detail="Usuario inexistente")
    return user

def get_current_active_user(user=Depends(get_current_user)):
    if user.disabled:
        raise HTTPException(status_code=400, detail="Cuenta de usuario desactivada")
    return user

def require_role(*roles):
    def checker(user=Depends(get_current_active_user)):
        if user.role not in roles:
            from fastapi import HTTPException
            raise HTTPException(status_code=403, detail="No tiene permisos para esta operación")
        return user
    return checker
