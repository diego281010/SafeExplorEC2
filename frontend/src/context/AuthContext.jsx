import { createContext, useContext, useState } from "react";

// Contexto global de autenticación (sin Firebase).
// La sesión (token JWT + datos del usuario) se guarda en localStorage.
// Expone: user, userData, rol ("admin" | "turista"), isAdmin, loading,
// iniciarSesion(token, usuario) y cerrarSesion().
//
// TODO Sprint 1 (Login): llamar a iniciarSesion() con la respuesta del endpoint de login.
const AuthContext = createContext(null);
const STORAGE_KEY = "safeexplorec_session";

function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(leerSesion);

  const iniciarSesion = (token, usuario) => {
    const nueva = { token, usuario };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nueva));
    setSession(nueva);
  };

  const cerrarSesion = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  };

  const userData = session?.usuario || null;
  const rol = userData?.rol || null;

  const value = {
    user: userData,
    userData,
    token: session?.token || null,
    rol,
    isAdmin: rol === "admin",
    loading: false,
    iniciarSesion,
    cerrarSesion,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
}
