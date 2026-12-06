import { pendiente } from "./api";

// TODO (sprints siguientes): reemplazar por llamadas reales con request("/zonas", ...)
// Mientras tanto devuelven datos vacíos para que la app compile y se pueda navegar.

export async function obtenerZonas() {
  return [];
}

export const crearZona = () => pendiente("POST /zonas");
export const actualizarZona = () => pendiente("PUT /zonas/:id");
export const eliminarZona = () => pendiente("DELETE /zonas/:id");
