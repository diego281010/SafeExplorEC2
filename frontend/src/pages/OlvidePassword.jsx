import "../components/login/Login.css";
import { FaEnvelope, FaShieldAlt } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { request } from "../services/api";

// Paso 1 de recuperar contraseña: el usuario ingresa su correo
// -> POST /api/recuperar-password (el backend envía el enlace por correo)
function OlvidePassword() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onChange", reValidateMode: "onChange" });

  const enviarCorreo = async ({ email }) => {
    try {
      const { msg } = await request("/recuperar-password", {
        method: "POST",
        body: { email: email.trim() },
      });
      toast.success(msg || "Revisa tu correo electrónico");
      reset();
    } catch (error) {
      toast.error(error.message || "No se pudo enviar el correo de recuperación");
    }
  };

  return (
    <div className="login-container">
      <div className="auth-layout" data-aos="fade-up" data-aos-duration="800">
        <div className="auth-image" data-aos="fade-right" data-aos-duration="900">
          <div className="auth-image__overlay">
            <FaShieldAlt className="auth-image__icon" />
            <h2>¿Olvidaste tu contraseña?</h2>
            <p>Ingresa tu correo y te enviaremos un enlace para crear una nueva.</p>
          </div>
        </div>

        <div className="login-card" data-aos="fade-left" data-aos-duration="900">
          <h1 className="login-title">RECUPERAR CONTRASEÑA</h1>

          <form className="formulario" onSubmit={handleSubmit(enviarCorreo)}>
            <div className="input-group">
              <FaEnvelope className="icon" />
              <input
                type="email"
                placeholder="correo"
                autoComplete="email"
                {...register("email", {
                  required: true,
                  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  maxLength: { value: 100, message: "Máximo 100 caracteres" },
                })}
              />
            </div>
            {errors.email?.type === "required" && <span className="errors">El email es requerido</span>}
            {errors.email?.type === "pattern" && <span className="errors">Ingresa un email válido</span>}
            {errors.email?.type === "maxLength" && <span className="errors">{errors.email.message}</span>}

            <button className="btn-login" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "ENVIANDO..." : "ENVIAR ENLACE"}
            </button>
          </form>

          <p className="register-link">
            ¿Ya la recordaste?
            <NavLink to="/login"><span>Inicia sesión</span></NavLink>
          </p>
        </div>
      </div>
    </div>
  );
}

export default OlvidePassword;