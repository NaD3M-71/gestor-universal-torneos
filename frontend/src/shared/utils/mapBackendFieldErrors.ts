import type { AnyFieldLikeMetaBase } from "@tanstack/react-form";
import type { ApiClientError } from "@api/handleApiError";

export interface FormWithSetFieldMeta<TFields extends object> {
  setFieldMeta: (
    field: keyof TFields & string,
    updater: (prev: AnyFieldLikeMetaBase) => AnyFieldLikeMetaBase,
  ) => void;
}

export interface FieldMetaLike {
  errors: ReadonlyArray<unknown>;
  errorMap?: Record<string, unknown>;
}

/**
 * Extrae un mensaje legible a partir de un error desconocido (priorizando
 * `ApiClientError` y sus `fieldErrors` si existen).
 */
export function getErrorMessage(err: unknown, fallback: string): string {
  const apiError = err as Partial<ApiClientError> | undefined;

  if (Array.isArray(apiError?.fieldErrors) && apiError.fieldErrors.length > 0) {
    const detalles = apiError.fieldErrors
      .map((item) => item?.mensaje)
      .filter(
        (msg): msg is string =>
          typeof msg === "string" && msg.trim().length > 0,
      );

    if (detalles.length > 0) {
      return detalles.join(" ");
    }
  }

  if (
    typeof apiError?.message === "string" &&
    apiError.message.trim().length > 0
  ) {
    return apiError.message;
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }

  return fallback;
}

/**
 * Extrae el mensaje de error prioritario de un campo de TanStack Form:
 * 1. Error proveniente del servidor (`errorMap.onServer`).
 * 2. Primer error de validación del cliente (`errors`, string o `{ message: string }`).
 */
export function getFieldErrorMessage(meta: FieldMetaLike): string | null {
  const serverError = meta.errorMap?.onServer;
  if (typeof serverError === "string" && serverError.trim().length > 0) {
    return serverError;
  }

  if (!meta.errors || meta.errors.length === 0) {
    return null;
  }

  const firstError = meta.errors[0];
  if (typeof firstError === "string" && firstError.trim().length > 0) {
    return firstError;
  }

  if (
    firstError &&
    typeof firstError === "object" &&
    "message" in firstError &&
    typeof (firstError as { message: unknown }).message === "string"
  ) {
    return (firstError as { message: string }).message;
  }

  return null;
}

/**
 * Mapea los `fieldErrors` de un `ApiClientError` hacia `errorMap.onServer`
 * de cada campo del formulario y devuelve un mensaje general si corresponde.
 */
export function mapBackendFieldErrors<TFields extends object>(
  err: unknown,
  form: FormWithSetFieldMeta<TFields>,
): string | null {
  const apiError = err as Partial<ApiClientError> | undefined;
  const details = Array.isArray(apiError?.fieldErrors)
    ? apiError.fieldErrors
    : [];

  let mappedAnyField = false;

  for (const detail of details) {
    if (detail?.campo && detail?.mensaje) {
      form.setFieldMeta(detail.campo as keyof TFields & string, (prev) => ({
        ...prev,
        errorMap: {
          ...prev.errorMap,
          onServer: detail.mensaje,
        },
      }));
      mappedAnyField = true;
    }
  }

  if (apiError?.message) {
    return mappedAnyField ? null : apiError.message;
  }

  return err instanceof Error ? err.message : "Ocurrió un error inesperado.";
}

export function clearFormServerErrors<TValues extends object>(
  form: FormWithSetFieldMeta<TValues>,
  fields: Array<keyof TValues & string>,
) {
  for (const field of fields) {
    form.setFieldMeta(field, (prev) => ({
      ...prev,
      errorMap: {
        ...prev.errorMap,
        onServer: undefined,
      },
    }));
  }
}
