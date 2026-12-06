// src/components/login/Login.jsx
import "./Login.css";
import { FaUser, FaLock, FaShieldAlt } from "react-icons/fa";
import { NavLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { pendiente } from "../../services/api";

function Login() {

  const navigate = useNavigate()
  const { iniciarSesion } = useAuth()
  const { register, handleSubmit, formState: { errors } } = useForm({
  mode: 'onChange',
  reValidateMode: 'onChange', 
});

  const handleLogin = async (data) => {
    const { email, password } = data
    try {
      // TODO Sprint 1 (Login): reemplazar por la llamada real al backend, p. ej.:
      //   const { token, usuario } = await request("/login", { method: "POST", body: { email, password } })
      //   iniciarSesion(token, usuario)
      console.log("Login (pendiente de backend):", email, password ? "***" : "", typeof iniciarSesion)
      await pendiente("POST /login")
      toast.success("¡Bienvenido de nuevo! 🎉")
      navigate('/perfil')
    } catch (error) {
      console.log(error)
      toast.error(error.message || "No se pudo iniciar sesión")
    }
  }

  return (
    <div className="login-container">
      <div className="auth-layout" data-aos="fade-up" data-aos-duration="800">

        <div
          className="auth-image"
          data-aos="fade-right"
          data-aos-duration="900"
        >
          <div className="auth-image__overlay">
            <FaShieldAlt className="auth-image__icon" />
            <h2>Explora Quito con seguridad</h2>
            <p>Mapas, estadísticas y alertas para tomar decisiones informadas en tus recorridos.</p>
          </div>
        </div>

        <div className="login-card" data-aos="fade-left" data-aos-duration="900">
          <h1 className="login-title" data-aos="fade-down" data-aos-delay="150">INICIAR SESION</h1>

          <form className="formulario" onSubmit={handleSubmit(handleLogin)}>

            <div className="input-group" data-aos="fade-right" data-aos-delay="200">
              <FaUser className="icon" />
              <input
                type="email"
                placeholder="correo"
                {...register("email", { 
                  required: true,
                  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, // ✅ AGREGADO: Formato de email válido
                  maxLength: { value: 100, message: "Máximo 100 caracteres" },
                })}
              />
            </div>
            {errors.email && errors.email.type === "required" && <span className="errors">El email es requerido</span>}
            {errors.email && errors.email.type === "pattern" && <span className="errors">Ingresa un email válido</span>}
            {errors.email && errors.email.type === "maxLength" && <span className="errors">{errors.email.message}</span>}

            <div className="input-group" data-aos="fade-left" data-aos-delay="250">
              <FaLock className="icon" />
              <input
                type="password"
                placeholder="contraseña"
                {...register("password", {
                  required: true,
                  minLength: { value: 5, message: "La contraseña debe tener al menos 5 caracteres" },
                  maxLength: { value: 50, message: "Máximo 50 caracteres" },
                })}
              />
            </div>
            {errors.password && errors.password.type === "required" && <span className="errors">La contraseña es requerida</span>}
            {errors.password && (errors.password.type === "minLength" || errors.password.type === "maxLength") && (
              <span className="errors">{errors.password.message}</span>
            )}

            <button className="btn-login" data-aos="zoom-in" data-aos-delay="350" type="submit">
              INGRESAR
            </button>

          </form>

          {/* TODO Sprint 1 (Recuperar contraseña): crear la ruta /olvide-password */}
          <p className="register-link" data-aos="fade-up" data-aos-delay="400">
            <NavLink to="/olvide-password"><span>¿Olvidaste tu contraseña?</span></NavLink>
          </p>

          <p className="register-link" data-aos="fade-up" data-aos-delay="450">
            ¿No tienes cuenta?
            <NavLink to="/register"><span>Regístrate</span></NavLink>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;