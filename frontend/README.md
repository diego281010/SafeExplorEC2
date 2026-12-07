# SafeExplorEC

![Portada de SafeExplorEC](src/.docs/images/safeexplorec-banner.png)

Plataforma web para consultar zonas turísticas y zonas de riesgo en Quito, Ecuador.

Versión: 1.0.0

---

## Descripción

SafeExplorEC es una aplicación web que busca ayudar a turistas y residentes a conocer diferentes lugares de Quito.

La plataforma permite visualizar zonas turísticas y zonas de riesgo mediante un mapa interactivo, además de consultar información importante sobre cada lugar.

---

## Funcionalidades

- Visualización de zonas turísticas.
- Visualización de zonas de riesgo.
- Mapa interactivo de Quito.
- Registro con confirmación de cuenta por correo electrónico.
- Inicio de sesión con JWT.
- Recuperación de contraseña por correo electrónico.
- Administración del perfil del usuario.
- Envío de quejas y sugerencias.
- Administración de zonas.
- Visualización de estadísticas.
- Chatbot de ayuda.
- Diseño adaptable a computadoras y dispositivos móviles.

---

## Tecnologías utilizadas

**Frontend**

- React
- Vite
- React Router
- Leaflet
- Chart.js

**Backend**

- Node.js
- Express
- MongoDB Atlas con Mongoose
- JSON Web Tokens (JWT)
- Nodemailer

**Despliegue y herramientas**

- Vercel
- Git y GitHub

---

## Estructura del proyecto

```
SafeExplorEC/
├── backend/    API REST: Node.js + Express + MongoDB (Mongoose)
└── frontend/   Aplicación web: React + Vite
```

---

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/diego281010/SafeExplorEC2.git
cd SafeExplorEC2
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev             # http://localhost:3000
```

Variables del archivo `backend/.env`:

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (por defecto `3000`) |
| `DATABASE_URL` | Cadena de conexión de MongoDB Atlas |
| `URL_FRONTEND` | URL del frontend, se usa en los enlaces de los correos |
| `HOST_MAILTRAP`, `PORT_MAILTRAP`, `USER_MAILTRAP`, `PASS_MAILTRAP` | Servidor SMTP para enviar los correos |
| `JWT_SECRET` | Clave para firmar los tokens de sesión |

### 3. Frontend (en otra terminal)

```bash
cd frontend
cp .env.example .env    # VITE_BACKEND_URL=http://localhost:3000/api
npm install
npm run dev             # http://localhost:5173
```

---

## API

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/registro` | Registrar una cuenta y enviar el correo de confirmación |
| `GET` | `/api/confirmar/:token` | Confirmar la cuenta |
| `POST` | `/api/login` | Iniciar sesión y obtener el token JWT |
| `GET` | `/api/perfil` | Ver el perfil (requiere `Authorization: Bearer <token>`) |
| `POST` | `/api/recuperar-password` | Enviar el correo para restablecer la contraseña |
| `GET` | `/api/recuperar-password/:token` | Comprobar el enlace de recuperación |
| `POST` | `/api/nuevo-password/:token` | Guardar la nueva contraseña |

Los endpoints de zonas y quejas se implementarán en los siguientes sprints.

---

## Despliegue

El backend y el frontend se despliegan en Vercel como dos proyectos separados del mismo repositorio, con **Root Directory** `backend` y `frontend` respectivamente.

- **Backend:** configurar en Vercel las mismas variables del `backend/.env`. En MongoDB Atlas, permitir el acceso desde `0.0.0.0/0` (Vercel no tiene una IP fija).
- **Frontend:** configurar `VITE_BACKEND_URL` con la URL del backend terminada en `/api`. El archivo `frontend/vercel.json` evita el error 404 al recargar una página.

---

## Capturas

### Página principal

![Página principal](src/.docs/images/pagina-principal.png)

### Mapa interactivo

![Mapa interactivo](src/.docs/images/mapa.png)

### Acerca de nosotros

![Nosotros](src/.docs/images/nosotros.png)

### Zonas

![Zonas](src/.docs/images/zonas.png)

---

## Integrantes

- Diego Almeida
- Nicolay Barreno
- Alejandro Aguirre
- Briander Verdezoto

---

## Mejoras futuras

- Mostrar zonas cercanas al usuario.
- Agregar más filtros de búsqueda.
- Crear una aplicación en base de la página web.
- Mejorar la accesibilidad de la aplicación.
