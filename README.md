# SafeExplorEC

Plataforma web para consultar zonas turísticas y zonas de riesgo en Quito, Ecuador.

```
SafeExplorEC/
├── backend/    API REST: Node.js + Express + MongoDB (Mongoose)
└── frontend/   React + Vite
```

## Levantar en local

```bash
# Backend
cd backend
cp .env.example .env    # completar DATABASE_URL (MongoDB Atlas), JWT_SECRET, correo…
npm install
npm run dev             # http://localhost:3000

# Frontend (otra terminal)
cd frontend
cp .env.example .env    # VITE_BACKEND_URL=http://localhost:3000/api
npm install
npm run dev             # http://localhost:5173
```

## Estado de la migración

- Se eliminó por completo el backend anterior (Firebase Auth, Firestore, Firebase Hosting y sus workflows).
- El frontend consume el nuevo backend a través de `frontend/src/services/` (`api.js`, `zonas.js`, `quejas.js`).
  Las funciones que aún no tienen endpoint devuelven `[]` o un error "Pendiente".
- La sesión se maneja en `frontend/src/context/AuthContext.jsx` (token + usuario en localStorage).
- Las imágenes de `frontend/src/.docs/images/` y el resto del frontend siguen igual que antes.

Ver el reparto de tareas del laboratorio (Sprint 0 y Sprint 1) en el documento del equipo.
