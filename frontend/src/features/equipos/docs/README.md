# Módulo `equipos`

Inscripción, consulta, eliminación y distribución grupal de equipos participantes dentro de un torneo.

## Arquitectura y responsabilidades

- `types/equipo.types.ts`: tipos de dominio para equipos, integrantes y payloads de asignación/sorteo de grupos.
- `service/equipoService.ts`: llamadas HTTP a los endpoints de equipos del torneo usando `validarId` y propagando `ApiClientError`.
- `hooks/useEquipoQueries.ts`: queries y mutaciones de TanStack Query (`useEquiposQuery`, `useCrearEquipoMutation`, `useEliminarEquipoMutation`, `useAsignarGruposMutation`, `useSortearGruposMutation`), invalidando caché de equipos y torneo según corresponda.
- `hooks/useInscripcionEquipo.ts` y `components/InscripcionEquiposForm.tsx`: formulario con `@tanstack/react-form` + Zod para registrar un equipo y parsear integrantes separados por coma.

## Reglas de negocio y validaciones clave

- **Limpieza de integrantes**: el texto de integrantes separado por comas se recorta (`trim`) y descarta entradas vacías antes de enviarse al backend.
- **Control de cupo**: cuando la cantidad de equipos inscriptos alcanza `torneo.cantidadParticipantes`, se bloquea la inscripción de nuevos equipos (`cupoAlcanzado`).
- **Asignación y sorteo de grupos**: permite asignar grupos de forma manual o ejecutar un sorteo automático, validando que no queden equipos sin grupo ni grupos vacíos o desbalanceados al persistir.
- **Manejo de errores**: errores de validación de campo o del servidor se manejan de forma centralizada con `mapBackendFieldErrors`, `getFieldErrorMessage` y `getErrorMessage`.

## Alcance actual y próximos pasos

Disponible para torneos en estado `borrador` mientras se configuran participantes y zonas. Una vez iniciado el torneo (`en_curso`), la inscripción y modificación de equipos queda bloqueada en el flujo de competencia.