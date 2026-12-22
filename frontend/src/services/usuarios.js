import { request } from "./api";

export const registrarUsuario = (formData, token) =>
  request("/usuarios", { method: "POST", body: formData, token });
