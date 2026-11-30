from fastapi import APIRouter, Depends, HTTPException, Response
from sqlmodel import Session, select
from app.core.deps import get_session, get_current_active_user, require_role
from app.core.security import hash_password, verify_password, create_access_token
from app.core.config import settings
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UserCreate, UserPublic

router=APIRouter(prefix="/auth",tags=["Autenticación"])
@router.post("/register",response_model=UserPublic,status_code=201)
def register(data:UserCreate,session:Session=Depends(get_session)):
    if session.exec(select(Usuario).where((Usuario.username==data.username)|(Usuario.email==data.email))).first():
        raise HTTPException(409,"username o email ya existen")
    user=Usuario(username=data.username,full_name=data.full_name,email=data.email,hashed_password=hash_password(data.password),role="user")
    session.add(user); session.commit(); session.refresh(user); return user
@router.post("/token")
def login(response:Response,username:str=__import__("fastapi").Form(...),password:str=__import__("fastapi").Form(...),session:Session=Depends(get_session)):
    user=session.exec(select(Usuario).where(Usuario.username==username)).first()
    if not user or not verify_password(password,user.hashed_password): raise HTTPException(401,"Credenciales incorrectas")
    if user.disabled: raise HTTPException(400,"Cuenta de usuario desactivada")
    token=create_access_token(str(user.id))
    response.set_cookie("access_token",token,httponly=True,secure=settings.COOKIE_SECURE,samesite="lax",max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES*60,path="/")
    return {"message":"Login exitoso"}
@router.post("/logout")
def logout(response:Response):
    response.delete_cookie("access_token",path="/"); return {"message":"Sesión cerrada"}
@router.get("/me",response_model=UserPublic)
def me(user=Depends(get_current_active_user)): return user
