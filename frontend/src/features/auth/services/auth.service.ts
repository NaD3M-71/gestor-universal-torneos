import { axiosClient } from "@axios-client";
import type {
  CredencialesLogin,
  DatosRegistro,
  RespuestaUsuario,
  UsuarioPublico,
} from "../types/auth.types";

/**
 * Capa de acceso a la API para autenticación.
 * No gestiona estado de React ni muestra notificaciones directamente:
 * realiza la petición HTTP y devuelve los datos tipados (o lanza `ApiClientError`
 * vía el interceptor de `axiosClient` si algo falla).
 */

export const authService = {
  /** Inicia sesión con email y contraseña; el backend setea la cookie HttpOnly. */
  async login(credenciales: CredencialesLogin): Promise<UsuarioPublico> {
    const { data } = await axiosClient.post<RespuestaUsuario>(
      "/auth/login",
      credenciales,
    );
    return data.usuario;
  },

  /** Registra un nuevo organizador y devuelve los datos públicos creados. */
  async register(datos: DatosRegistro): Promise<UsuarioPublico> {
    const { data } = await axiosClient.post<RespuestaUsuario>(
      "/auth/registro",
      datos,
    );
    return data.usuario;
  },

  /** Cierra la sesión activa en el backend (limpia la cookie HttpOnly). */
  async logout(): Promise<void> {
    await axiosClient.post("/auth/logout");
  },

  /** Obtiene el usuario autenticado a partir de la cookie de sesión actual. */
  async getCurrentUser(): Promise<UsuarioPublico> {
    const { data } = await axiosClient.get<RespuestaUsuario>("/auth/me", {
      silentStatuses: [401],
    });
    return data.usuario;
  },
};
