// Tipos públicos del módulo de autenticación
export type {
  UsuarioPublico,
  CredencialesLogin,
  DatosRegistro,
  RespuestaUsuario,
} from "./types/auth.types";

// Servicio HTTP
export { authService } from "./services/auth.service";

// Store de Zustand
export { useAuthStore } from "./stores/useAuthStore";

// Hooks de TanStack Query
export {
  authQueryKeys,
  useCurrentUserQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
} from "./hooks/useAuthQueries";

// Hooks de formulario (@tanstack/react-form)
export { useLoginForm, useRegisterForm } from "./hooks/useAuthForms";

// Componentes / vistas de autenticación
export { LoginView, RegisterView } from "./views/AuthViews";
