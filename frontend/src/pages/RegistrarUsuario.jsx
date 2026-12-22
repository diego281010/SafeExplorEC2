import "../components/register/Register.css";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { registrarUsuario } from "../services/usuarios";

const campos = [
  { name: "nombre", label: "Nombre" },
  { name: "apellido", label: "Apellido" },
  { name: "cedula", label: "Cédula", pattern: /^\d{10}$/, error: "Debe tener 10 dígitos" },
  { name: "telefono", label: "Celular", pattern: /^09\d{8}$/, error: "Formato 09XXXXXXXX" },
  { name: "username", label: "Usuario", pattern: /^[a-zA-Z0-9_]{3,20}$/, error: "3 a 20 letras, números o _" },
  { name: "email", label: "Correo", type: "email" },
];

function RegistrarUsuario() {
  const { token } = useAuth();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const guardar = async (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (key !== "imagen") formData.append(key, value);
      else if (value?.[0]) formData.append(key, value[0]);
    });

    try {
      const { msg } = await registrarUsuario(formData, token);
      toast.success(msg);
      reset();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="login-container">
      <div className="register-card">
        <h1 className="login-title">REGISTRAR USUARIO</h1>

        <form className="formulario" onSubmit={handleSubmit(guardar)} noValidate>
          {campos.map(({ name, label, type = "text", pattern, error }) => (
            <div key={name} style={{ width: "100%" }}>
              <div className="input-group">
                <input
                  type={type}
                  placeholder={label}
                  aria-label={label}
                  {...register(name, {
                    required: `${label} es obligatorio`,
                    pattern: pattern && { value: pattern, message: error },
                  })}
                />
              </div>
              {errors[name] && <span className="errors">{errors[name].message}</span>}
            </div>
          ))}

          <div className="input-group">
            <select aria-label="Rol" {...register("rol")}>
              <option value="turista">Turista</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          <div className="input-group">
            <input type="file" accept="image/*" aria-label="Foto (opcional)" {...register("imagen")} />
          </div>

          <button className="btn-login" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "REGISTRANDO..." : "REGISTRAR"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default RegistrarUsuario;
