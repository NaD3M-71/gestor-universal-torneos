import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import {
  clearFormServerErrors,
  mapBackendFieldErrors,
} from "@utils/mapBackendFieldErrors";
import { useCrearEquipoMutation } from "./useEquipoQueries";

const inscribirEquipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre del equipo es obligatorio.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  integrantesTexto: z.string(),
});

export type InscribirEquipoFormValues = z.infer<typeof inscribirEquipoSchema>;

const CAMPOS_EQUIPO = [
  "nombre",
  "integrantesTexto",
] as const satisfies ReadonlyArray<keyof InscribirEquipoFormValues & string>;

interface UseInscripcionEquipoParams {
  torneoId: number;
  cupoAlcanzado: boolean;
}

export const useInscripcionEquipo = ({
  torneoId,
  cupoAlcanzado,
}: UseInscripcionEquipoParams) => {
  const crearEquipoMutation = useCrearEquipoMutation(torneoId);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      nombre: "",
      integrantesTexto: "",
    } satisfies InscribirEquipoFormValues,
    validators: {
      onSubmit: inscribirEquipoSchema,
    },
    onSubmit: async ({ value }) => {
      if (cupoAlcanzado) return;

      setErrorGeneral(null);
      clearFormServerErrors(form, [...CAMPOS_EQUIPO]);

      const integrantes = value.integrantesTexto
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item.length > 0);

      try {
        await crearEquipoMutation.mutateAsync({
          nombre: value.nombre.trim(),
          integrantes: integrantes.length > 0 ? integrantes : undefined,
        });
        form.reset();
      } catch (err) {
        const mensaje = mapBackendFieldErrors<InscribirEquipoFormValues>(
          err,
          form,
        );
        if (mensaje) {
          setErrorGeneral(mensaje);
        }
      }
    },
  });

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void form.handleSubmit();
  };

  return {
    form,
    isSubmitting: crearEquipoMutation.isPending,
    errorGeneral,
    handleSubmitForm,
  };
};
