/**
 * Datos públicos del organizador autenticado devueltos por el backend
 * dentro de `{ usuario }` en `/api/auth/registro`, `/api/auth/login` y `/api/auth/me`.
 * El `id` permite contrastar con `torneo.creador_id` para validar permisos.
 */
export interface UsuarioPublico {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
}

/**
 * Credenciales enviadas a `POST /api/auth/login`.
 */
export interface CredencialesLogin {
  email: string;
  contrasenia: string;
}

/**
 * Datos requeridos por `POST /api/auth/registro` para crear un organizador.
 */
export interface DatosRegistro {
  nombre: string;
  apellido: string;
  email: string;
  contrasenia: string;
}

/**
 * Respuesta estándar del backend cuando devuelve un usuario (`201` en registro,
 * `200` en login y `200` en `/api/auth/me`).
 */
export interface RespuestaUsuario {
  usuario: UsuarioPublico;
}
