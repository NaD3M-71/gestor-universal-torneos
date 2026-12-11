# Módulo de Enfrentamientos

Este módulo encapsula la visualización, filtrado y carga/edición de resultados de enfrentamientos dentro de una fase de torneo.

## Estructura de carpetas

- `components/`
  - `ListaEnfrentamientosFase.tsx`: muestra los enfrentamientos agrupados por fecha (y por grupo dentro de cada fecha), con selector por fecha, filtro por estado (`Todos`, `Pendientes`, `Jugados`) y acciones para cargar o editar resultados.
  - `ModalCargarResultado.tsx`: modal para registrar o modificar el resultado de un enfrentamiento (marcador, ganador, empate o comentario según corresponda).
- `hooks/`
  - `useEnfrentamientoQueries.ts`: queries y mutaciones de React Query para consultar enfrentamientos y enviar resultados.
  - `useFormularioResultado.ts`: estado y validación del formulario de carga/edición de resultados.
  - `useListaEnfrentamientos.ts`: parseo de instancias (`grupo_X_fecha_Y`, `fecha_Y`, etc.), detección de partidos jugados, selección automática de la fecha actual y agrupación cronológica.
- `service/`
  - `enfrentamientoService.ts`: comunicación HTTP con los endpoints de enfrentamientos.
- `types/`
  - `enfrentamiento.types.ts`: tipos de dominio para enfrentamientos, equipos y payloads de resultado.
- `validators/`
  - `enfrentamiento.validator.ts`: reglas y esquemas de validación para la carga de resultados y modos de carga.
- `index.ts`: punto de entrada público del módulo.

## Comportamiento clave del listado y filtros

- **Filtro por fecha**: agrupa los partidos por jornada/fecha cronológica (por ejemplo, `Fecha 1`, `Fecha 2`), mostrando todos los grupos pertenecientes a esa fecha.
- **Estado por defecto en `"Pendientes"`**: inicia filtrado en partidos pendientes para priorizar la carga de resultados de la jornada, manteniendo disponibles `"Todos"` y `"Jugados"` para auditoría o consulta.
- **Selección automática de fecha actual**: identifica la primera fecha cronológica con partidos pendientes (o la última si ya no quedan pendientes) y la aplica automáticamente sin depender de `useEffect` con `setState` (asociando la selección manual a la firma del lote de partidos).