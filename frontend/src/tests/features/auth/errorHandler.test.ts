import { describe, it, expect, vi } from "vitest";
import {
  mapBackendFieldErrors,
  type FormWithSetFieldMeta,
} from "../../../shared/utils/mapBackendFieldErrors";

type TestFields = {
  email: string;
  contrasenia: string;
};

function createMockForm() {
  const metaByField = new Map<string, { errorMap?: Record<string, unknown> }>();

  const form: FormWithSetFieldMeta<TestFields> = {
    setFieldMeta: vi.fn((field, updater) => {
      const prev = metaByField.get(field) ?? { errorMap: {} };
      const next = updater(prev as never);
      metaByField.set(field, next);
    }),
  };

  return { form, metaByField };
}

describe("mapBackendFieldErrors", () => {
  it("debe mapear fieldErrors en errorMap.onServer y devolver null si hay mensaje general", () => {
    const { form, metaByField } = createMockForm();

    const errorSimulado = {
      message: "Los datos enviados no son válidos.",
      fieldErrors: [
        { campo: "email", mensaje: "El formato del correo es inválido." },
      ],
    };

    const mensajeGeneral = mapBackendFieldErrors<TestFields>(
      errorSimulado,
      form,
    );

    expect(mensajeGeneral).toBeNull();
    expect(form.setFieldMeta).toHaveBeenCalledTimes(1);
    expect(metaByField.get("email")?.errorMap?.onServer).toBe(
      "El formato del correo es inválido.",
    );
  });

  it("debe devolver el mensaje general cuando no hay fieldErrors por campo", () => {
    const { form } = createMockForm();

    const errorSimulado = {
      message: "Credenciales inválidas.",
      fieldErrors: [],
    };

    const mensajeGeneral = mapBackendFieldErrors<TestFields>(
      errorSimulado,
      form,
    );

    expect(mensajeGeneral).toBe("Credenciales inválidas.");
  });

  it("debe devolver un mensaje de fallback si el error es desconocido", () => {
    const { form } = createMockForm();

    const mensajeGeneral = mapBackendFieldErrors<TestFields>({}, form);

    expect(mensajeGeneral).toBe("Ocurrió un error inesperado.");
  });
});
