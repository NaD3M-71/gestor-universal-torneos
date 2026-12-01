import { clearFormServerErrors } from "@utils/mapBackendFieldErrors";
import { useLoginForm } from "../hooks/useAuthForms";

interface LoginFormProps {
  onSuccess?: () => void;
  onSwitchToRegister?: () => void;
}

export function LoginForm({ onSuccess, onSwitchToRegister }: LoginFormProps) {
  const { form, formError, isSubmitting } = useLoginForm({ onSuccess });

  return (
    <div className="items-center justify-center w-full max-w-md rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-grafito shadow-md">
      <h1 className="text-xl font-bold text-grafito">Iniciar sesión</h1>
      <p className="mt-1 text-sm text-grafito/75">
        Ingresá con tu cuenta de organizador para administrar tus torneos.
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
                  autoComplete="current-password"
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
                  placeholder="••••••••"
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

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-azulAcero px-4 py-2.5 text-sm font-semibold text-neutroClaro transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Ingresando..." : "Ingresar"}
        </button>
      </form>

      {onSwitchToRegister && (
        <p className="mt-5 text-center text-sm text-grafito/80">
          ¿Todavía no tenés cuenta?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-semibold text-azulAcero underline-offset-2 hover:underline"
          >
            Registrarte
          </button>
        </p>
      )}
    </div>
  );
}
