import { clearFormServerErrors } from "@utils/mapBackendFieldErrors";
import { useRegisterForm } from "../hooks/useAuthForms";

interface RegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
}

export function RegisterForm({
  onSuccess,
  onSwitchToLogin,
}: RegisterFormProps) {
  const { form, formError, isSubmitting } = useRegisterForm({ onSuccess });

  return (
    <div className="items-center justify-center w-full max-w-md rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-grafito shadow-md">
      <h1 className="text-xl font-bold text-grafito">Crear cuenta</h1>
      <p className="mt-1 text-sm text-grafito/75">
        Registrate para crear y gestionar torneos desde la plataforma.
      </p>

      {formError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-peligro bg-peligro/15 px-3.5 py-2.5 text-sm font-medium text-grafito"
        >
          {formError}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void form.handleSubmit();
        }}
        className="mt-5 space-y-4"
        noValidate
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <form.Field name="nombre">
            {(field) => {
              const serverError = field.state.meta.errorMap?.onServer as
                string | undefined;

              return (
                <div>
                  <label
                    htmlFor={field.name}
                    className="block text-sm font-medium text-grafito"
                  >
                    Nombre
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type="text"
                    autoComplete="given-name"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      field.handleChange(e.target.value);
                      clearFormServerErrors(form, [field.name]);
                    }}
                    className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-grafito outline-none transition ${
                      serverError
                        ? "border-peligro focus:border-peligro"
                        : "border-grafito/25 focus:border-azulAcero"
                    }`}
                    placeholder="Nombre"
                  />
                  {serverError && (
                    <p className="mt-1 text-xs font-medium text-peligro">
                      {serverError}
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>

          <form.Field name="apellido">
            {(field) => {
              const serverError = field.state.meta.errorMap?.onServer as
                string | undefined;

              return (
                <div>
                  <label
                    htmlFor={field.name}
                    className="block text-sm font-medium text-grafito"
                  >
                    Apellido
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type="text"
                    autoComplete="family-name"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      field.handleChange(e.target.value);
                      clearFormServerErrors(form, [field.name]);
                    }}
                    className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-grafito outline-none transition ${
                      serverError
                        ? "border-peligro focus:border-peligro"
                        : "border-grafito/25 focus:border-azulAcero"
                    }`}
                    placeholder="Apellido"
                  />
                  {serverError && (
                    <p className="mt-1 text-xs font-medium text-peligro">
                      {serverError}
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>
        </div>

        <form.Field name="email">
          {(field) => {
            const serverError = field.state.meta.errorMap?.onServer as
              string | undefined;

            return (
              <div>
                <label
                  htmlFor={field.name}
                  className="block text-sm font-medium text-grafito"
                >
                  Correo electrónico
                </label>
                <input
                  id={field.name}
                  name={field.name}
                  type="email"
                  autoComplete="email"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => {
                    field.handleChange(e.target.value);
                    clearFormServerErrors(form, [field.name]);
                  }}
                  className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-grafito outline-none transition ${
                    serverError
                      ? "border-peligro focus:border-peligro"
                      : "border-grafito/25 focus:border-azulAcero"
                  }`}
                  placeholder="organizador@ejemplo.com"
                />
                {serverError && (
                  <p className="mt-1 text-xs font-medium text-peligro">
                    {serverError}
                  </p>
                )}
              </div>
            );
          }}
        </form.Field>

        <form.Field name="contrasenia">
          {(field) => {
            const serverError = field.state.meta.errorMap?.onServer as
              string | undefined;

            return (
              <div>
                <label
                  htmlFor={field.name}
                  className="block text-sm font-medium text-grafito"
                >
                  Contraseña
                </label>
                <input
                  id={field.name}
                  name={field.name}
                  type="password"
                  autoComplete="new-password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => {
                    field.handleChange(e.target.value);
                    clearFormServerErrors(form, [field.name]);
                  }}
                  className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-grafito outline-none transition ${
                    serverError
                      ? "border-peligro focus:border-peligro"
                      : "border-grafito/25 focus:border-azulAcero"
                  }`}
                  placeholder="Mínimo 8 caracteres"
                />
                {serverError && (
                  <p className="mt-1 text-xs font-medium text-peligro">
                    {serverError}
                  </p>
                )}
              </div>
            );
          }}
        </form.Field>

        <form.Field name="confirmarContrasenia">
          {(field) => (
            <div>
              <label
                htmlFor={field.name}
                className="block text-sm font-medium text-grafito"
              >
                Confirmar contraseña
              </label>
              <input
                id={field.name}
                name={field.name}
                type="password"
                autoComplete="new-password"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => {
                  field.handleChange(e.target.value);
                  clearFormServerErrors(form, [field.name]);
                }}
                className="mt-1 w-full rounded-lg border border-grafito/25 bg-white px-3 py-2 text-sm text-grafito outline-none transition focus:border-azulAcero"
                placeholder="Repetí la contraseña"
              />
            </div>
          )}
        </form.Field>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-verdeVictoria px-4 py-2.5 text-sm font-semibold text-neutroClaro transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
        </button>
      </form>

      {onSwitchToLogin && (
        <p className="mt-5 text-center text-sm text-grafito/80">
          ¿Ya tenés cuenta?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-semibold text-azulAcero underline-offset-2 hover:underline"
          >
            Iniciar sesión
          </button>
        </p>
      )}
    </div>
  );
}
