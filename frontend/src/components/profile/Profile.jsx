// src/components/profile/Profile.jsx
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { request } from "../../services/api";
import "./Profile.css";

// HU-005/006/007 (Administrador) y HU-030/031/032 (Turista):
// registrar, visualizar y editar información personal.
function Profile() {
  const { user, userData, token, actualizarUsuario, cerrarSesion } = useAuth();
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (userData) {
      reset({
        nombre: userData.nombre || "",
        apellido: userData.apellido || "",
        telefono: userData.telefono || "",
        cedula: userData.cedula || "",
      });
    }
  }, [userData, reset]);

  const handleUpdate = async (data) => {
    if (!user) return;
    setGuardando(true);
    try {
      const respuesta = await request("/perfil", {
        method: "PUT",
        body: data,
        token,
      });
      actualizarUsuario(respuesta.usuario);
      toast.success(respuesta.msg);
      setEditando(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setGuardando(false);
    }
  };

  const handleLogout = () => {
    cerrarSesion();
    window.location.href = "/";
  };

  if (!userData) {
    return (
      <section className="profile">
        <div className="profile__card">
          <p>Cargando información de tu perfil...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="profile">
      <div className="profile__card" data-aos="fade-up">
        <div className="profile__header">
          <h1>Mi Perfil</h1>
          <span className={`profile__badge profile__badge--${userData.rol}`}>
            {userData.rol === "admin" ? "Administrador" : "Turista"}
          </span>
        </div>

        {!editando ? (
          <>
            <div className="profile__info">
              <div className="profile__field">
                <span className="profile__label">Nombre</span>
                <span className="profile__value">{userData.nombre || "Sin registrar"}</span>
              </div>
              <div className="profile__field">
                <span className="profile__label">Apellido</span>
                <span className="profile__value">{userData.apellido || "Sin registrar"}</span>
              </div>
              <div className="profile__field">
                <span className="profile__label">Correo</span>
                <span className="profile__value">{userData.email}</span>
              </div>
              <div className="profile__field">
                <span className="profile__label">Teléfono</span>
                <span className="profile__value">{userData.telefono || "Sin registrar"}</span>
              </div>
              <div className="profile__field">
                <span className="profile__label">Cédula</span>
                <span className="profile__value">{userData.cedula || "Sin registrar"}</span>
              </div>
            </div>

            <div className="profile__actions">
              <button className="btn" onClick={() => setEditando(true)}>
                Editar información
              </button>
              <button className="btn btn--outline" onClick={handleLogout}>
                Cerrar sesión
              </button>
            </div>
          </>
        ) : (
          <form className="profile__form" onSubmit={handleSubmit(handleUpdate)}>
            <div className="campo">
              <label>Nombre</label>
              <input
                type="text"
                {...register("nombre", {
                  required: "El nombre es requerido",
                  maxLength: { value: 50, message: "Máximo 50 caracteres" },
                })}
              />
              {errors.nombre && <span className="errors">{errors.nombre.message}</span>}
            </div>

            <div className="campo">
              <label>Apellido</label>
              <input
                type="text"
                {...register("apellido", {
                  maxLength: { value: 50, message: "Máximo 50 caracteres" },
                })}
              />
              {errors.apellido && <span className="errors">{errors.apellido.message}</span>}
            </div>

            <div className="campo">
              <label>Teléfono</label>
              <input
                type="tel"
                placeholder="0999999999"
                {...register("telefono", {
                  pattern: {
                    value: /^09\d{8}$/,
                    message: "Ingresa un número válido (09XXXXXXXX)"
                  }
                })}
              />
              {errors.telefono && <span className="errors">{errors.telefono.message}</span>}
            </div>

            <div className="campo">
              <label>Cédula</label>
              <input
                type="text"
                placeholder="1234567890"
                {...register("cedula", {
                  pattern: {
                    value: /^\d{10}$/,
                    message: "La cédula debe tener 10 dígitos"
                  }
                })}
              />
              {errors.cedula && <span className="errors">{errors.cedula.message}</span>}
            </div>

            <div className="profile__actions">
              <button className="btn" type="submit" disabled={guardando}>
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setEditando(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default Profile;