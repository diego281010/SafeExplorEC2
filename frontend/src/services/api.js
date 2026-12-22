// Cliente base para consumir el nuevo backend (Express + MongoDB).
// La URL se configura en frontend/.env -> VITE_BACKEND_URL=http://localhost:3000/api
export const API_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000/api";

export async function request(path, { method = "GET", body, token } = {}) {
  // Con FormData (imágenes) el navegador pone solo el Content-Type correcto
  const esFormData = body instanceof FormData;
  const headers = esFormData ? {} : { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: esFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.msg || `Error ${res.status}`);
  return data;
}

export const pendiente = (que) =>
  Promise.reject(new Error(`Pendiente: ${que} aún no existe en el nuevo backend`));
