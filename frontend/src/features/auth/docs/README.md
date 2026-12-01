# Módulo de Autenticación (`features/auth`)

Este módulo gestiona el inicio de sesión, registro, cierre de sesión y validación de sesión activa para organizadores del **Gestor Universal de Torneos**.

## Stack y decisiones clave
- **Transporte HTTP:** `axios` configurado con `withCredentials: true` para trabajar con cookies `HttpOnly` gestionadas por el backend.
- **Estado de sesión en cliente (`Zustand`):** `useAuthStore` guarda `usuario`, `sessionChecked` y `error`, persistiendo el estado en `gut-auth-storage` y sincronizando expiraciones de sesión.
- **Estado de servidor (`TanStack Query`):** `useCurrentUserQuery`, `useLoginMutation`, `useRegisterMutation` y `useLogoutMutation` manejan peticiones, caché e invalidaciones.
- **Formularios (`@tanstack/react-form`):** `useLoginForm` y `useRegisterForm` encapsulan valores, envío y errores de validación.
- **Feedback y errores:** los errores de campo se mapean con `mapBackendFieldErrors` (`shared/utils`) hacia `errorMap.onServer`, los errores generales se muestran en `formError` y las notificaciones globales se disparan con `feedback` (`FeedbackHost`).

## Estructura del módulo
- `types/auth.types.ts`: tipos públicos (`UsuarioPublico`, `CredencialesLogin`, `DatosRegistro`, etc.).
- `services/auth.service.ts` (o `api/auth.service.ts`): endpoints de autenticación (`/auth/login`, `/auth/registro`, `/auth/logout`, `/auth/yo`).
- `stores/useAuthStore.ts`: store de Zustand para el estado de autenticación.
- `hooks/useAuthQueries.ts`: queries y mutaciones de TanStack Query.
- `hooks/useAuthForms.ts`: hooks de formulario con `@tanstack/react-form`.
- `components/` (o `views/`): `LoginForm` y `RegisterForm`.
- `index.ts`: punto de entrada público del feature.