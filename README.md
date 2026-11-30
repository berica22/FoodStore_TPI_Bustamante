# Food Store — Trabajo Práctico Integrador
## Tecnicatura Universitaria en Programación — Programación IV

**Sistema web de gestión y pedidos de comida**

Aplicación web desarrollada para gestionar un negocio de comidas. Permite a los clientes registrarse, consultar el catálogo, administrar su carrito y realizar pedidos. También dispone de un panel administrativo para gestionar productos, categorías, stock, usuarios y pedidos.

El proyecto está desarrollado con una arquitectura cliente-servidor, utilizando **FastAPI y SQLModel para el backend**, y **React con TypeScript para el frontend**.

---

## Repositorio

**GitHub:** https://github.com/berica22/FoodStore_TPI_Bustamante

---

## Tecnologías utilizadas

### Backend
- Python 3.11 a 3.13.
- FastAPI.
- SQLModel y SQLAlchemy.
- Pydantic.
- SQLite para desarrollo local.
- PostgreSQL como alternativa de base de datos.
- JWT para autenticación.
- Cookies HttpOnly.
- Uvicorn.

### Frontend
- Node.js 20.19 o superior.
- React 19.
- TypeScript.
- Vite.
- Axios.
- TanStack Query.
- Zustand.
- React Router DOM.
- pnpm 9 o superior.

---

## Requisitos previos

Antes de instalar el proyecto es necesario contar con:

- Python 3.11, 3.12 o 3.13.
- Node.js 20.19 o superior.
- pnpm 9 o superior.
- Git.
- Visual Studio Code u otro editor de código.

Se recomienda utilizar dos terminales independientes: una para ejecutar el backend y otra para el frontend.

---

## Estructura del proyecto

```text
FoodStore_TPI_Bustamante/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── db/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── usuarios/
│   │   │   ├── categorias/
│   │   │   ├── productos/
│   │   │   └── pedidos/
│   │   └── main.py
│   ├── .env.example
│   ├── requirements.txt
│   └── README
│
├── frontend/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── features/
│   │   ├── routes/
│   │   ├── shared/
│   │   ├── store/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   ├── pnpm-lock.yaml
│   └── README
│
├── .gitignore
└── README.md
```

---

## Instalación y ejecución del backend

### 1. Ingresar a la carpeta

Desde la terminal, ubicarse en la carpeta raíz del proyecto y ejecutar:

```powershell
cd backend
```

### 2. Crear el entorno virtual

```powershell
py -3.12 -m venv .venv
```

### 3. Activar el entorno virtual

En Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Si PowerShell bloquea la ejecución de scripts, se puede habilitar para la sesión actual:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Luego activar nuevamente el entorno virtual.

### 4. Instalar las dependencias

```powershell
pip install -r requirements.txt
```

### 5. Configurar las variables de entorno

Crear el archivo `.env` a partir del ejemplo:

```powershell
Copy-Item .env.example .env
```

El archivo `.env` debe permanecer local y no debe publicarse en GitHub.

### 6. Inicializar la base de datos y cargar los datos iniciales

Ejecutar:

```powershell
python -m app.db.seed
```

Este proceso inicializa los datos necesarios para comenzar a utilizar el sistema, incluyendo el usuario administrador, categorías y productos.

El seed está diseñado para poder ejecutarse sin duplicar los registros iniciales.

### 7. Iniciar el servidor

```powershell
uvicorn app.main:app --reload
```

El backend estará disponible en:

- API: http://localhost:8000
- Swagger: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

---

## Variables de entorno del backend

Las variables se encuentran documentadas en `backend/.env.example`.

| Variable | Descripción | Valor de desarrollo |
|---|---|---|
| DATABASE_URL | Conexión a la base de datos | sqlite:///./foodstore.db |
| SECRET_KEY | Clave utilizada para firmar los JWT | Cambiar por una clave segura de al menos 32 caracteres |
| ALGORITHM | Algoritmo de firma | HS256 |
| ACCESS_TOKEN_EXPIRE_MINUTES | Tiempo de expiración del token | 30 |
| FRONTEND_ORIGIN | Origen permitido para CORS | http://localhost:5173 |
| COOKIE_SECURE | Requiere HTTPS para enviar la cookie | false |

Para el entorno local se utiliza SQLite. Si se desea trabajar con PostgreSQL, se debe configurar la correspondiente URL de conexión en `DATABASE_URL`.

**Importante:** la clave `SECRET_KEY` debe reemplazarse por una clave segura en cualquier entorno real.

---

## Instalación y ejecución del frontend

El backend debe permanecer ejecutándose en su terminal.

### 1. Abrir una segunda terminal

Desde la carpeta raíz del proyecto:

```powershell
cd frontend
```

### 2. Instalar las dependencias

```powershell
pnpm install
```

### 3. Configurar las variables de entorno

Crear el archivo `.env` utilizando el ejemplo:

```powershell
Copy-Item .env.example .env
```

### 4. Configurar la URL de la API

El archivo `frontend/.env` debe contener:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

Esta variable permite que el frontend se comunique con los endpoints del backend.

### 5. Ejecutar la aplicación

```powershell
pnpm dev
```

La aplicación estará disponible en:

http://localhost:5173

### 6. Generar la compilación de producción

Para comprobar la compilación del frontend:

```powershell
pnpm build
```

---

## Variables de entorno del frontend

| Variable | Descripción | Valor de desarrollo |
|---|---|---|
| VITE_API_URL | URL base de la API REST | http://localhost:8000/api/v1 |

El archivo de referencia se encuentra en `frontend/.env.example`.

---

## Credenciales iniciales

El seed genera un usuario administrador para ingresar al panel de administración.

| Dato | Valor |
|---|---|
| Usuario | admin |
| Contraseña | Admin1234! |
| Rol | admin |

Estas credenciales corresponden al entorno de desarrollo y pueden modificarse posteriormente.

---

## Funcionalidades principales

### Cliente
### USUARIO

Video; https://youtu.be/rYaNsxPv-g4


