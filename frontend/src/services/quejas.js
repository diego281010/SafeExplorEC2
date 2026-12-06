import { pendiente } from "./api";

// TODO (sprints siguientes): reemplazar por llamadas reales con request("/quejas", ...)

export async function obtenerQuejas() {
  return [];
}

export const crearQueja = () => pendiente("POST /quejas");
export const responderQueja = () => pendiente("PUT /quejas/:id");
