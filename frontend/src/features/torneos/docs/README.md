# Módulo `torneos`

Gestión de competencias, configuración de formatos, ciclo de vida del torneo y validación de reglas previas a la generación de fases y enfrentamientos.

## Arquitectura y responsabilidades

- `types/torneo.types.ts`: modelos de dominio (`Torneo`, `Fase`), estados (`borrador`, `en_curso`, `finalizado`, `cancelado`), formatos (`liga_simple`, `liga_doble`, `eliminacion_simple`, `eliminacion_doble`, `liguilla_eliminacion`, `grupos_eliminatorias`), sistemas de puntuación y DTOs (`CrearTorneoDTO`, `ActualizarTorneoDTO`).
- `service/torneoService.ts`: capa de acceso a la API REST con validación de IDs (`validarId`) y normalización de errores mediante `ApiClientError`.
- `hooks/useTorneoQueries.ts`: queries y mutaciones con TanStack Query (`useTorneosQuery`, `useTorneoDetalleQuery`, `useCrearTorneoMutation`, `useIniciarTorneoMutation`, `useCancelarTorneoMutation`).
- `validators/torneo.ts`: esquema de validación con Zod (`crearTorneoSchema`) y reglas de consistencia por formato.
- `utils/torneoCalculos.ts`: cálculos de participantes, potencias de 2, rondas eliminatorias, llaves asimétricas / byes y zonas impares.
- `hooks/useCrearTorneo.ts` y `views/CrearTorneoView.tsx`: formulario reactivo con `@tanstack/react-form` + Zod, recálculo dinámico y vista previa de la dinámica del torneo.
- `hooks/useMisTorneos.ts`, `views/MisTorneosView.tsx`, `components/TablaTorneos.tsx` y `components/ModalDetalleTorneo.tsx`: listado por pestañas de estado, acciones contextuales y detalle.
- `hooks/useEditarTorneo.ts` y `views/EditarTorneoView.tsx`: inscripción de equipos, asignación/sorteo de grupos, validación de cambios sin guardar, ajuste de cupo al iniciar y cancelación de borradores.

## Reglas de negocio y validaciones clave

- **Límites de participantes**: entre `2` y `128` equipos en total. En `grupos_eliminatorias`, el total resulta de `cantidadGrupos * participantesPorGrupo` y no puede superar `128`.
- **Grupos y clasificación**: la cantidad de grupos debe ser potencia de 2 (`2, 4, 8, 16, 32`). Se valida que no haya equipos sin grupo ni desbalances mayores a 1 entre grupos antes de guardar o iniciar.
- **Cambios sin guardar**: si existen modificaciones locales en la distribución de grupos que aún no fueron persistidas, se bloquea el inicio del torneo hasta guardar las asignaciones.
- **Ajuste de cupo al iniciar**: si el torneo se inicia en estado `en_curso` con menos equipos inscriptos que `cantidadParticipantes` (mínimo 2), se informa mediante confirmación previa que el cupo se ajustará a los inscriptos actuales.
- **Manejo de errores**: los errores de API se normalizan en `ApiClientError` y se mapean a campos (`mapBackendFieldErrors` / `getFieldErrorMessage`) o a mensajes generales (`getErrorMessage`).

## Alcance actual y próximos pasos

Este módulo cubre la creación, configuración y transición de estados (`borrador` -> `en_curso` / `cancelado`). La administración de fases, tabla de posiciones y generación/carga de resultados de enfrentamientos corresponde a las siguientes etapas del proyecto.