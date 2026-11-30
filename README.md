# Food Store — Trabajo Práctico Integrador · Programación IV

Aplicación web de pedidos de comida. Backend FastAPI + SQLModel y frontend React + TypeScript.

## Requisitos
- Python 3.11–3.13
- Node.js 20.19+
- pnpm 9+
- SQLite para desarrollo local. PostgreSQL puede utilizarse cambiando `DATABASE_URL`.

## Estructura
- `backend/`: API REST, autenticación, modelos, servicios, repositorios y Unit of Work.
- `frontend/`: aplicación React organizada por features.

## Backend
```powershell
cd backend
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python -m app.db.seed
uvicorn app.main:app --reload
```
API: http://localhost:8000  
Swagger: http://localhost:8000/docs  
ReDoc: http://localhost:8000/redoc

Credenciales iniciales: `admin` / `Admin1234!`

## Frontend
En otra terminal:
```powershell
cd frontend
pnpm install
Copy-Item .env.example .env
pnpm dev
```
Frontend: http://localhost:5173

## Variables de entorno
Backend: `backend/.env.example`  
Frontend: `frontend/.env.example`

## Seguridad
El JWT se entrega exclusivamente en cookie HttpOnly. El frontend no lee ni persiste el token. En producción se debe usar HTTPS y `COOKIE_SECURE=true`.

## Repositorio y video
Completar aquí la URL pública del repositorio y el enlace al video de demostración de 10 a 15 minutos:
- Repositorio: PENDIENTE
- Video: PENDIENTE

## Alcance
Incluye catálogo, autenticación por roles, administración, carrito persistente, checkout, pedidos, cancelación con restitución de stock y resumen administrativo. Las pruebas automatizadas, pasarela de pago, notificaciones e historial de estados están fuera del alcance indicado por la consigna.

## Estado de verificación de esta entrega
- Se generó la estructura completa de backend y frontend y se realizó una compilación sintáctica de los módulos Python.
- La instalación de dependencias, la ejecución contra una base de datos real y `pnpm build` se realizan en la siguiente etapa de preparación del entorno.
- Antes de la entrega académica final se debe ejecutar una revisión funcional integral de todos los endpoints y pantallas, completar los datos de repositorio/video y verificar los requisitos de TanStack Form/Table y los flujos administrativos CRUD contra la rúbrica.
