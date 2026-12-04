import { afterEach, describe, expect, it, vi } from "vitest";
import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";

/**
 * Como `axiosClient` se crea al importar el módulo (y lee `VITE_API_URL` en
 * ese momento), usamos `vi.resetModules()` + dynamic import cuando queremos
 * probar cambios de entorno o limpiar handlers entre tests.
 */
async function cargarModuloCliente() {
  vi.resetModules();
  const [
    { axiosClient, API_URL, setSessionExpiredHandler, setForbiddenHandler },
    { ApiClientError },
  ] = await Promise.all([
    import("@axios-client"),
    import("@api/handleApiError"),
  ]);
  return {
    axiosClient,
    API_URL,
    setSessionExpiredHandler,
    setForbiddenHandler,
    ApiClientError,
  };
}

function crearErrorAxiosSimulado(
  status: number,
  statusText: string,
  data: unknown,
  config: AxiosResponse["config"],
): AxiosError {
  const response: AxiosResponse = {
    data,
    status,
    statusText,
    headers: {},
    config,
  };

  return new AxiosError(
    `Request failed with status code ${status}`,
    AxiosError.ERR_BAD_RESPONSE,
    config,
    undefined,
    response,
  );
}

describe("axiosClient", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("usa VITE_API_URL como URL base de la API", async () => {
    vi.stubEnv("VITE_API_URL", "http://api.ejemplo.test/api/");
    const { axiosClient, API_URL } = await cargarModuloCliente();

    expect(API_URL).toBe("http://api.ejemplo.test/api");
    expect(axiosClient.defaults.baseURL).toBe("http://api.ejemplo.test/api");
  });

  it("usa el backend local en el puerto 3000 si VITE_API_URL no está definida", async () => {
    vi.stubEnv("VITE_API_URL", "");
    const { axiosClient } = await cargarModuloCliente();

    expect(axiosClient.defaults.baseURL).toBe("http://localhost:3000/api");
  });

  it("envía las cookies en cada petición", async () => {
    const { axiosClient } = await cargarModuloCliente();

    expect(axiosClient.defaults.withCredentials).toBe(true);
  });

  it("normaliza errores con el formato { error: { mensaje, detalles } } en ApiClientError", async () => {
    const { axiosClient, ApiClientError } = await cargarModuloCliente();

    axiosClient.defaults.adapter = async (config) => {
      throw crearErrorAxiosSimulado(
        400,
        "Bad Request",
        {
          error: {
            mensaje: "Los datos enviados no son válidos.",
            detalles: [{ campo: "email", mensaje: "Correo inválido." }],
          },
        },
        { ...config, headers: new AxiosHeaders(config.headers) },
      );
    };

    try {
      await axiosClient.post("/auth/registro", {});
      expect.unreachable("Debería haber rechazado con ApiClientError");
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ApiClientError);
      const apiErr = err as InstanceType<typeof ApiClientError>;
      expect(apiErr.message).toBe("Los datos enviados no son válidos.");
      expect(apiErr.status).toBe(400);
      expect(apiErr.fieldErrors).toEqual([
        { campo: "email", mensaje: "Correo inválido." },
      ]);
    }
  });

  it("dispara onSessionExpired ante un 401 fuera de rutas de auth", async () => {
    const { axiosClient, setSessionExpiredHandler, ApiClientError } =
      await cargarModuloCliente();
    const onExpired = vi.fn();
    setSessionExpiredHandler(onExpired);

    axiosClient.defaults.adapter = async (config) => {
      throw crearErrorAxiosSimulado(
        401,
        "Unauthorized",
        { error: { mensaje: "Necesitás iniciar sesión." } },
        { ...config, headers: new AxiosHeaders(config.headers) },
      );
    };

    await expect(axiosClient.get("/torneos")).rejects.toBeInstanceOf(
      ApiClientError,
    );
    expect(onExpired).toHaveBeenCalledTimes(1);
  });

  it("NO dispara onSessionExpired ante un 401 en /auth/login o /auth/me", async () => {
    const { axiosClient, setSessionExpiredHandler, ApiClientError } =
      await cargarModuloCliente();
    const onExpired = vi.fn();
    setSessionExpiredHandler(onExpired);

    axiosClient.defaults.adapter = async (config) => {
      throw crearErrorAxiosSimulado(
        401,
        "Unauthorized",
        { error: { mensaje: "Credenciales inválidas." } },
        { ...config, headers: new AxiosHeaders(config.headers) },
      );
    };

    await expect(axiosClient.post("/auth/login", {})).rejects.toBeInstanceOf(
      ApiClientError,
    );
    await expect(axiosClient.get("/auth/me")).rejects.toBeInstanceOf(
      ApiClientError,
    );
    expect(onExpired).not.toHaveBeenCalled();
  });

  it("dispara onForbidden ante un 403", async () => {
    const { axiosClient, setForbiddenHandler, ApiClientError } =
      await cargarModuloCliente();
    const onForbidden = vi.fn();
    setForbiddenHandler(onForbidden);

    axiosClient.defaults.adapter = async (config) => {
      throw crearErrorAxiosSimulado(
        403,
        "Forbidden",
        { error: { mensaje: "Prohibido." } },
        { ...config, headers: new AxiosHeaders(config.headers) },
      );
    };

    await expect(axiosClient.delete("/torneos/1")).rejects.toBeInstanceOf(
      ApiClientError,
    );
    expect(onForbidden).toHaveBeenCalledTimes(1);
  });
});
