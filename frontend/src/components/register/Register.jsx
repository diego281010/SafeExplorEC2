// src/components/register/Register.jsx
import "./Register.css";
import { FaUser, FaEnvelope, FaLock, FaShieldAlt, FaUserCog } from "react-icons/fa";
import { NavLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "../../utils/registrationValidation";
import { request } from "../../services/api";

function Register() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
  });

  const password = watch("password");

  const handleRegister = async (data) => {
    const { email, password: passwordValue, usuario, rol } = data;
    const normalizedEmail = (email || "").trim().toLowerCase();
    const normalizedUsername = (usuario || "").trim().toLowerCase();

    clearErrors(["email", "usuario", "password", "confirmPassword"]);

    if (!validateEmail(normalizedEmail)) {
      setError("email", { type: "custom", message: "Ingresa un email válido" });
      toast.error("Ingresa un email válido");
      return;
    }

    if (!validateUsername(usuario)) {
      setError("usuario", { type: "custom", message: "Usa 3 a 20 letras, números o guion bajo" });
      toast.error("El usuario debe tener entre 3 y 20 letras, números o guion bajo");
      return;
    }

    if (!validatePassword(passwordValue)) {
      setError("password", { type: "custom", message: "La contraseña debe tener al menos 6 caracteres" });
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    try {
      // El backend valida duplicados (correo / usuario) y envía el correo de confirmación
      const payload = {
        nombre: usuario.trim(),
        username: normalizedUsername,
        email: normalizedEmail,
        password: passwordValue,
        rol: rol === "admin" ? "admin" : "turista",
      };
      const { msg } = await request("/registro", { method: "POST", body: payload });

      toast.success(msg || "¡Registro exitoso! 🎉 Revisa tu correo para confirmar la cuenta");
      navigate("/login");
    } catch (error) {
      console.log(error.message);
      const mensaje = error.message || "Ocurrió un error al registrar el usuario";
      // Marca el campo que causó el error según la respuesta del backend
      if (mensaje.includes("correo")) {
        setError("email", { type: "custom", message: mensaje });
      } else if (mensaje.includes("usuario")) {
        setError("usuario", { type: "custom", message: mensaje });
      } else if (mensaje.includes("contraseña")) {
        setError("password", { type: "custom", message: mensaje });
      }
      toast.error(mensaje);
    }
  };

  const onFormError = () => {
    toast.warn("Revisa los campos marcados en el formulario ⚠️");
  };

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
            <h2>Únete a SafeExplorEC</h2>
            <p>Regístrate y empieza a explorar Quito con información clara sobre zonas seguras.</p>
          </div>
        </div>

        <div className="register-card" data-aos="fade-left" data-aos-duration="900">
          <h1 className="login-title" data-aos="fade-down" data-aos-delay="150">
            REGISTRARSE
          </h1>

          <form className="formulario" onSubmit={handleSubmit(handleRegister, onFormError)}>

            <div className="input-group" data-aos="fade-right" data-aos-delay="200">
              <FaUser className="icon" />
              <input
                type="text"
                placeholder="Usuario"
                autoComplete="username"
                {...register("usuario", {
                  required: "El usuario es requerido",
                  maxLength: { value: 20, message: "Máximo 20 caracteres" },
                })}
              />
            </div>
            {errors.usuario && <span className="errors">{errors.usuario.message}</span>}

            <div className="input-group" data-aos="fade-left" data-aos-delay="250">
              <FaEnvelope className="icon" />
              <input
                type="email"
                placeholder="Correo"
                autoComplete="email"
                {...register("email", {
                  required: "El correo es requerido",
                  maxLength: { value: 100, message: "Máximo 100 caracteres" },
                })}
              />
            </div>
            {errors.email && <span className="errors">{errors.email.message}</span>}

            <div className="input-group" data-aos="fade-right" data-aos-delay="300">
              <FaUserCog className="icon" />
              <select defaultValue="turista" {...register("rol", { required: "Selecciona un rol" })}>
                <option value="turista">Turista</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            {errors.rol && <span className="errors">{errors.rol.message}</span>}

            <div className="input-group" data-aos="fade-left" data-aos-delay="350">
              <FaLock className="icon" />
              <input
                type="password"
                placeholder="Contraseña"
                autoComplete="new-password"
                {...register("password", {
                  required: "La contraseña es requerida",
                  minLength: { value: 6, message: "La contraseña debe tener al menos 6 caracteres" },
                  maxLength: { value: 50, message: "Máximo 50 caracteres" },
                })}
              />
            </div>
            {errors.password && <span className="errors">{errors.password.message}</span>}

            <div className="input-group" data-aos="fade-right" data-aos-delay="400">
              <FaShieldAlt className="icon" />
              <input
                type="password"
                placeholder="Confirmar contraseña"
                autoComplete="new-password"
                {...register("confirmPassword", {
                  required: "Confirma tu contraseña",
                  maxLength: { value: 50, message: "Máximo 50 caracteres" },
                  validate: (value) => value === password || "Las contraseñas no coinciden",
                })}
              />
            </div>
            {errors.confirmPassword && <span className="errors">{errors.confirmPassword.message}</span>}

            <button className="btn-login" data-aos="zoom-in" data-aos-delay="450" type="submit">
              REGISTRAR
            </button>

          </form>

          <p className="register-link" data-aos="fade-up" data-aos-delay="500">
            ¿Ya tienes cuenta? <NavLink to="/login"><span>Inicia sesión</span></NavLink>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;
