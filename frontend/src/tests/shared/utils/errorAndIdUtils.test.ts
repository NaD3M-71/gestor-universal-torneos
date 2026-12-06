import { describe, expect, it, vi } from "vitest";
import { ApiClientError } from "@api/handleApiError";
import { validarId } from "@utils/validarId";
import {
  clearFormServerErrors,
  getErrorMessage,
  getFieldErrorMessage,
  mapBackendFieldErrors,
  type FormWithSetFieldMeta,
} from "@utils/mapBackendFieldErrors";

describe("validarId", () => {
  it("permite enteros positivos", () => {
    expect(() => validarId(1, "ID de torneo")).not.toThrow();
    expect(() => validarId(120, "ID de equipo")).not.toThrow();
  });

  it.each([0, -5, 2.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "lanza error para valor inválido: %s",
    (valorInvalido) => {
      expect(() => validarId(valorInvalido, "ID de torneo")).toThrow(
        "El ID de torneo no es válido.",
      );
    },
  );
});

describe("getErrorMessage", () => {
  it("combina los mensajes de fieldErrors si existen en ApiClientError", () => {
    const err = new ApiClientError("Error de validación", {
      status: 400,
      fieldErrors: [
        { campo: "nombre", mensaje: "El nombre ya existe." },
        { campo: "cupo", mensaje: "Cupo inválido." },
      ],
    });

    expect(getErrorMessage(err, "Fallback")).toBe(
      "El nombre ya existe. Cupo inválido.",
    );
  });

  it("usa el mensaje de ApiClientError cuando no hay fieldErrors", () => {
    const err = new ApiClientError("Torneo no encontrado", { status: 404 });
    expect(getErrorMessage(err, "Fallback")).toBe("Torneo no encontrado");
  });

  it("usa el fallback cuando el error no tiene mensaje útil", () => {
    expect(getErrorMessage(null, "Error por defecto")).toBe(
      "Error por defecto",
    );
  });
});

describe("getFieldErrorMessage, mapBackendFieldErrors y clearFormServerErrors", () => {
  it("prioriza errorMap.onServer sobre errors del cliente", () => {
    expect(
      getFieldErrorMessage({
        errors: [{ message: "Error local" }],
        errorMap: { onServer: "Error del servidor" },
      }),
    ).toBe("Error del servidor");
  });

  it("mapea errores de campo del backend y limpia onServer", () => {
    const setFieldMeta = vi.fn();
    const fakeForm: FormWithSetFieldMeta<{ nombre: string }> = {
      setFieldMeta,
    };

    const err = new ApiClientError("Validación fallida", {
      status: 422,
      fieldErrors: [{ campo: "nombre", mensaje: "Nombre duplicado" }],
    });

    const mensajeGeneral = mapBackendFieldErrors(err, fakeForm);
    expect(mensajeGeneral).toBeNull();
    expect(setFieldMeta).toHaveBeenCalledTimes(1);

    setFieldMeta.mockClear();
    clearFormServerErrors(fakeForm, ["nombre"]);
    expect(setFieldMeta).toHaveBeenCalledTimes(1);
  });
});
