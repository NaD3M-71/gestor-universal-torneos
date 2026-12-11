# Feature: Vista Pública (`publico`)

Módulo encargado de exponer la vista pública de solo lectura de un torneo (`/torneos/:id/ver`) sin requerir autenticación ni sesión iniciada.

## Propósito y alcance

Permite que cualquier persona con el enlace del torneo consulte su estado actual, fases, tabla de posiciones, enfrentamientos y cuadro de eliminación sin poder modificar resultados ni cerrar fases.

Solo aplica a torneos disponibles públicamente en el backend (`en_curso` o `finalizado`); los torneos en borrador, cancelados o inexistentes devuelven error y se muestran con el estado de vista pública no disponible.

## Estructura del módulo

- `types/publico.types.ts`: define `CampeonVistaPublica`, `TorneoDeVistaPublica`, `FaseDeVistaPublica` y `VistaPublica` alineados con la respuesta de `GET /api/publico/torneos/:torneoId`.
- `service/publicoService.ts`: implementa `obtenerVistaPublicaTorneo(torneoId)` validando el ID y consultando `/publico/torneos/:torneoId` mediante `axiosClient`.
- `hooks/useVistaPublicaTorneo.ts`: encapsula la consulta con TanStack Query (`["torneo-publico", torneoId]`), ordena las fases por `orden`, selecciona por defecto la fase `activa` (o la última iniciada si no hay activa) y expone `esEliminacion` y `faseYaEmpezo`.
- `views/FixtureView.tsx`: renderiza cabecera del torneo, banner de campeón (si está `finalizado`), selector de fases, tabla de posiciones por defecto en fases de puntos con pestaña a fixture/resultados, o cuadro de eliminación en fases eliminatorias, todo con `puedeEditar={false}`.
- `views/FixturePage.tsx`: valida el parámetro `:id` de la ruta `/torneos/:id/ver` y monta `FixtureView` o la pantalla de enlace inválido.
- `index.ts`: exporta la API pública del módulo (`FixturePage`, `FixtureView`, `useVistaPublicaTorneo`, `vistaPublicaTorneoQueryKey`, `obtenerVistaPublicaTorneo` y tipos).

## Integración con otros módulos

- **Componentes compartidos de fases y enfrentamientos**: reutiliza `TablaPosicionesFase`, `CuadroEliminacionFase` y `ListaEnfrentamientosFase` pasando `puedeEditar={false}` y omitiendo callbacks de mutación.
- **Utilidad de enlace público (`features/torneos/utils/enlacePublico.ts`)**: `ModalDetalleTorneo` y `TablaTorneos` construyen y copian la URL `/torneos/:id/ver` usando `obtenerUrlPublicaTorneo` y `copiarEnlacePublicoTorneo`.

## Casos de borde contemplados

- **ID inválido o torneo no encontrado**: `FixturePage` maneja IDs no numéricos o `<= 0`, y `FixtureView` muestra estado de error con opción de reintentar o volver.
- **Fase pendiente**: cuando `faseActual.estado === "pendiente"`, informa que la fase aún no comenzó en lugar de renderizar tablas o llaves vacías.
- **Torneo finalizado**: muestra el bloque de campeón cuando `torneo.estado === "finalizado"` y `torneo.campeon` está presente.