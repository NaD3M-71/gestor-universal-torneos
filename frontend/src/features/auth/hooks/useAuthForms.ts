import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import {
  mapBackendFieldErrors,
  clearFormServerErrors,
} from "@utils/mapBackendFieldErrors.ts";
import type { CredencialesLogin, DatosRegistro } from "../types/auth.types";
import { useLoginMutation, useRegisterMutation } from "./useAuthQueries";

/**
 * Toma el error ya normalizado por `handleApiError` (`ApiClientError`) y revisa
 * si trae `fieldErrors` (errores por campo que manda el backend en un `400` de
 * validación, por ejemplo `[{ campo: "email", mensaje: "Ya está registrado" }]`).
 *
 * - Si logra asociar errores a campos específicos del form, los guarda en
 *   `errorMap.onServer` de cada campo y devuelve `null` (porque el aviso ya quedó
 *   pegado al input correspondiente).
 * - Si no hay errores por campo (por ejemplo: credenciales inválidas, sin conexión
 *   o error 500), devuelve el mensaje general para mostrarlo arriba del form.
 */

interface UseLoginFormOptions {
  /** Callback opcional que corre cuando el login sale bien (ej: redirigir) */
  onSuccess?: () => void;
}

/**
 * Hook de formulario para iniciar sesión (`POST /api/auth/login`).
 * Combina `@tanstack/react-form` (estado y campos del form) con `useLoginMutation`
 * (llamada HTTP, actualización de `useAuthStore` y toast de bienvenida/error).
 */
export function useLoginForm(options?: UseLoginFormOptions) {
  const loginMutation = useLoginMutation();
  // Error general del formulario (distinto a errores campo por campo)
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    // Valores iniciales de los campos del formulario
    defaultValues: {
      email: "",
      contrasenia: "",
    } satisfies CredencialesLogin,

    // Se ejecuta cuando el usuario envía el formulario
    onSubmit: async ({ value }) => {
      // Limpiamos cualquier error previo antes de intentar de nuevo
      setFormError(null);
      clearFormServerErrors<CredencialesLogin>(form, ["email", "contrasenia"]);

      try {
        // Ejecutamos la mutación y esperamos el resultado (`mutateAsync`)
        await loginMutation.mutateAsync({
          email: value.email.trim(),
          contrasenia: value.contrasenia,
        });

        // Si todo salió bien, avisamos a la vista
        options?.onSuccess?.();
      } catch (err) {
        // Si falló, `axiosClient` ya convirtió el error en `ApiClientError`
        // Separamos errores por campo de un mensaje general para el formulario
        const generalError = mapBackendFieldErrors<CredencialesLogin>(
          err,
          form,
        );
        setFormError(generalError);
      }
    },
  });

  // Devolvemos solo lo que la vista necesita para renderizar y deshabilitar botones
  return {
    form,
    formError,
    isSubmitting: loginMutation.isPending,
    resetErrors: () => {
      setFormError(null);
      clearFormServerErrors<CredencialesLogin>(form, ["email", "contrasenia"]);
      loginMutation.reset();
    },
  };
}

interface RegisterFormValues extends DatosRegistro {
  // Campo extra solo para validar en frontend que el usuario escribió bien la clave
  confirmarContrasenia: string;
}

interface UseRegisterFormOptions {
  /** Callback opcional que corre cuando el registro sale bien. */
  onSuccess?: () => void;
}

/**
 * Hook de formulario para registrar un organizador (`POST /api/auth/registro`).
 * Valida confirmación de contraseña, envía los datos limpios vía `useRegisterMutation`
 * y reparte errores de validación del backend en los campos correspondientes.
 */
export function useRegisterForm(options?: UseRegisterFormOptions) {
  const registerMutation = useRegisterMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      nombre: "",
      apellido: "",
      email: "",
      contrasenia: "",
      confirmarContrasenia: "",
    } satisfies RegisterFormValues,

    onSubmit: async ({ value }) => {
      // Limpiamos errores anteriores
      setFormError(null);
      clearFormServerErrors<RegisterFormValues>(form, [
        "nombre",
        "apellido",
        "email",
        "contrasenia",
        "confirmarContrasenia",
      ]);

      // Validación previa en cliente: no llamamos al backend si no coinciden
      if (value.contrasenia !== value.confirmarContrasenia) {
        setFormError("Las contraseñas no coinciden.");
        return;
      }

      try {
        // Armamos el DTO exacto que espera el backend (sin `confirmarContrasenia`)
        const payload: DatosRegistro = {
          nombre: value.nombre.trim(),
          apellido: value.apellido.trim(),
          email: value.email.trim(),
          contrasenia: value.contrasenia,
        };

        // Disparamos el registro a través de TanStack Query
        await registerMutation.mutateAsync(payload);

        // Avisamos a la vista si el registro fue exitoso
        options?.onSuccess?.();
      } catch (err) {
        // Traducimos `ApiClientError` a errores de campo o mensaje general
        const generalError = mapBackendFieldErrors<RegisterFormValues>(
          err,
          form,
        );
        setFormError(generalError);
      }
    },
  });

  return {
    form,
    formError,
    isSubmitting: registerMutation.isPending,
    resetErrors: () => {
      setFormError(null);
      clearFormServerErrors<RegisterFormValues>(form, [
        "nombre",
        "apellido",
        "email",
        "contrasenia",
        "confirmarContrasenia",
      ]);
      registerMutation.reset();
    },
  };
}
