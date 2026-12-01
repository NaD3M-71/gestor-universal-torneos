import type { AnyFieldLikeMetaBase } from "@tanstack/react-form";
import type { ApiClientError } from "@api/handleApiError";

export interface FormWithSetFieldMeta<TFields extends object> {
  setFieldMeta: (
    field: keyof TFields & string,
    updater: (prev: AnyFieldLikeMetaBase) => AnyFieldLikeMetaBase,
  ) => void;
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
