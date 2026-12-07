import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { FaLock, FaShieldAlt, FaSpinner, FaTimesCircle } from "react-icons/fa";
import { request } from "../services/api";
import "../components/login/Login.css";

// Paso 2 de recuperar contraseña: llega desde el enlace del correo
// /recuperar-password/:token
//   1) GET  /api/recuperar-password/:token  -> valida el token
//   2) POST /api/nuevo-password/:token      -> guarda la contraseña nueva
function NuevoPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [estado, setEstado] = useState("cargando"); // cargando | valido | invalido
  const [mensaje, setMensaje] = useState("");
  // StrictMode ejecuta los efectos dos veces en desarrollo; validamos una sola vez.
  const yaValidado = useRef(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onChange", reValidateMode: "onChange" });
  const password = watch("password");

  useEffect(() => {
    if (yaValidado.current) return;
    yaValidado.current = true;

    const validarToken = async () => {
      try {
        await request(`/recuperar-password/${token}`);
        setEstado("valido");
      } catch (error) {
        setMensaje(error.message || "El enlace no es válido o ya fue utilizado");
        setEstado("invalido");
      }
    };
    validarToken();
  }, [token]);

  const guardarPassword = async ({ password, confirmpassword }) => {
    try {
      const { msg } = await request(`/nuevo-password/${token}`, {
        method: "POST",
        body: { password, confirmpassword },
      });
      toast.success(msg || "Contraseña actualizada");
      navigate("/login");
    } catch (error) {
      toast.error(error.message || "No se pudo actualizar la contraseña");
    }
  };

  const iconStyle = { fontSize: "4rem", marginBottom: "1rem" };

  if (estado !== "valido") {
    return (
      <div className="login-container">
        <div className="login-card" style={{ textAlign: "center" }} data-aos="fade-up">
          {estado === "cargando" ? (
            <>
              <FaSpinner style={iconStyle} />
              <h1 className="login-title">VERIFICANDO...</h1>
              <p>Estamos validando tu enlace.</p>
            </>
          ) : (
            <>
              <FaTimesCircle style={{ ...iconStyle, color: "#c62828" }} />
              <h1 className="login-title">ENLACE NO VÁLIDO</h1>
              <p>{mensaje}</p>
              <NavLink
                to="/olvide-password"
                className="btn-login"
                style={{ display: "inline-block", marginTop: "1.5rem", textDecoration: "none" }}
              >
                SOLICITAR OTRO ENLACE
              </NavLink>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="auth-layout" data-aos="fade-up" data-aos-duration="800">
        <div className="auth-image" data-aos="fade-right" data-aos-duration="900">
          <div className="auth-image__overlay">
            <FaShieldAlt className="auth-image__icon" />
            <h2>Crea tu nueva contraseña</h2>
            <p>Elige una contraseña segura de al menos 6 caracteres.</p>
          </div>
        </div>

        <div className="login-card" data-aos="fade-left" data-aos-duration="900">
          <h1 className="login-title">NUEVA CONTRASEÑA</h1>

          <form className="formulario" onSubmit={handleSubmit(guardarPassword)}>
            <div className="input-group">
              <FaLock className="icon" />
              <input
                type="password"
                placeholder="nueva contraseña"
                autoComplete="new-password"
                {...register("password", {
                  required: "La contraseña es requerida",
                  minLength: { value: 6, message: "La contraseña debe tener al menos 6 caracteres" },
                  maxLength: { value: 50, message: "Máximo 50 caracteres" },
                })}
              />
            </div>
            {errors.password && <span className="errors">{errors.password.message}</span>}

            <div className="input-group">
              <FaLock className="icon" />
              <input
                type="password"
                placeholder="confirmar contraseña"
                autoComplete="new-password"
                {...register("confirmpassword", {
                  required: "Confirma tu contraseña",
                  validate: (value) => value === password || "Las contraseñas no coinciden",
                })}
              />
            </div>
            {errors.confirmpassword && <span className="errors">{errors.confirmpassword.message}</span>}

            <button className="btn-login" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "GUARDANDO..." : "GUARDAR CONTRASEÑA"}
            </button>
          </form>

          <p className="register-link">
            <NavLink to="/login"><span>Volver a iniciar sesión</span></NavLink>
          </p>
        </div>
      </div>
    </div>
  );
}

export default NuevoPassword;