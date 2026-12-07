import { useEffect, useRef, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { FaCheckCircle, FaTimesCircle, FaSpinner } from "react-icons/fa";
import { request } from "../services/api";
import "../components/login/Login.css";

// Página a la que llega el usuario desde el enlace del correo de confirmación:
// /confirmar/:token -> GET /api/confirmar/:token
function Confirmar() {
  const { token } = useParams();
  const [estado, setEstado] = useState("cargando"); // cargando | ok | error
  const [mensaje, setMensaje] = useState("");
  // En desarrollo, StrictMode ejecuta los efectos dos veces; la segunda llamada
  // fallaría porque el token ya se usó. Con esta bandera solo se llama una vez.
  const yaConfirmado = useRef(false);

  useEffect(() => {
    if (yaConfirmado.current) return;
    yaConfirmado.current = true;

    const confirmar = async () => {
      try {
        const { msg } = await request(`/confirmar/${token}`);
        setMensaje(msg);
        setEstado("ok");
      } catch (error) {
        setMensaje(error.message || "No se pudo confirmar la cuenta");
        setEstado("error");
      }
    };
    confirmar();
  }, [token]);

  const iconStyle = { fontSize: "4rem", marginBottom: "1rem" };

  return (
    <div className="login-container">
      <div className="login-card" style={{ textAlign: "center" }} data-aos="fade-up">
        {estado === "cargando" && (
          <>
            <FaSpinner style={iconStyle} />
            <h1 className="login-title">CONFIRMANDO...</h1>
            <p>Estamos activando tu cuenta.</p>
          </>
        )}

        {estado === "ok" && (
          <>
            <FaCheckCircle style={{ ...iconStyle, color: "#2e7d32" }} />
            <h1 className="login-title">¡CUENTA CONFIRMADA!</h1>
            <p>{mensaje}</p>
            <NavLink to="/login" className="btn-login" style={{ display: "inline-block", marginTop: "1.5rem", textDecoration: "none" }}>
              INICIAR SESIÓN
            </NavLink>
          </>
        )}

        {estado === "error" && (
          <>
            <FaTimesCircle style={{ ...iconStyle, color: "#c62828" }} />
            <h1 className="login-title">NO SE PUDO CONFIRMAR</h1>
            <p>{mensaje}</p>
            <p className="register-link">
              ¿Ya confirmaste tu cuenta? <NavLink to="/login"><span>Inicia sesión</span></NavLink>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default Confirmar;
