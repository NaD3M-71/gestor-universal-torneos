import React from "react";
import { getFieldErrorMessage } from "@utils/mapBackendFieldErrors";
import { useInscripcionEquipo } from "../hooks/useInscripcionEquipo";

interface InscripcionEquiposFormProps {
  torneoId: number;
  cupoAlcanzado: boolean;
}

export const InscripcionEquiposForm: React.FC<InscripcionEquiposFormProps> = ({
  torneoId,
  cupoAlcanzado,
}) => {
  const { form, isSubmitting, errorGeneral, handleSubmitForm } =
    useInscripcionEquipo({
      torneoId,
      cupoAlcanzado,
    });

  return (
    <div className="h-fit rounded-xl border border-grafito/15 bg-neutroClaro p-6 text-grafito shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-grafito">Inscribir Equipo</h2>

      {errorGeneral && (
        <div className="mb-4 rounded-lg border border-peligro/30 bg-peligro/10 p-3 text-xs text-peligro">
          {errorGeneral}
        </div>
      )}

      <form onSubmit={handleSubmitForm} noValidate className="space-y-4">
        <form.Field name="nombre">
          {(field) => {
            const msgError = getFieldErrorMessage(field.state.meta);
            return (
              <div>
                <label
                  htmlFor={field.name}
                  className="mb-1 block text-xs font-semibold text-grafito"
                >
                  Nombre del Equipo *
                </label>
                <input
                  id={field.name}
                  type="text"
                  value={field.state.value}
                  disabled={cupoAlcanzado || isSubmitting}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="w-full rounded-lg border border-grafito/25 bg-white px-3 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30 disabled:bg-grafito/5"
                  placeholder="Ej: Los Picapiedras"
                />
                {msgError && (
                  <span className="mt-1 block text-xs text-peligro">
                    {msgError}
                  </span>
                )}
              </div>
            );
          }}
        </form.Field>

        <form.Field name="integrantesTexto">
          {(field) => {
            const msgError = getFieldErrorMessage(field.state.meta);
            return (
              <div>
                <label
                  htmlFor={field.name}
                  className="mb-1 block text-xs font-semibold text-grafito"
                >
                  Integrantes (separados por coma)
                </label>
                <textarea
                  id={field.name}
                  rows={3}
                  value={field.state.value}
                  disabled={cupoAlcanzado || isSubmitting}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="w-full rounded-lg border border-grafito/25 bg-white px-3 py-2 text-sm text-grafito focus:border-azulAcero focus:outline-none focus:ring-2 focus:ring-azulAcero/30 disabled:bg-grafito/5"
                  placeholder="Juan Pérez, Carlos Gómez..."
                />
                {msgError && (
                  <span className="mt-1 block text-xs text-peligro">
                    {msgError}
                  </span>
                )}
              </div>
            );
          }}
        </form.Field>

        <button
          type="submit"
          disabled={cupoAlcanzado || isSubmitting}
          className="w-full rounded-lg bg-azulAcero py-2 text-sm font-semibold text-neutroClaro shadow transition-opacity hover:opacity-95 disabled:opacity-50"
        >
          {cupoAlcanzado
            ? "Cupo Completo"
            : isSubmitting
              ? "Inscribiendo..."
              : "Agregar Equipo"}
        </button>
      </form>
    </div>
  );
};
