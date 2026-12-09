# Módulo de Fases

Este módulo gestiona las fases de un torneo (grupos y eliminación), incluyendo tablas de posiciones, resolución de empates, cierre de fases y visualización del cuadro eliminatorio.

## Estructura de carpetas

- `components/`
  - `CuadroEliminacionFase.tsx`: renderiza el cuadro eliminatorio en columnas progresivas de izquierda a derecha con alineación en árbol y conectores entre rondas, estrechando tipos según `idaYVuelta`.
  - `TarjetaPartidoSimple.tsx`: tarjeta compacta para cruces a partido único y estados `BYE` / pendientes.
  - `TarjetaPartidoIdaVuelta.tsx`: tarjeta para series de ida y vuelta con marcadores de ambas instancias y acciones de carga/edición.
  - `TablaPosicionesFase.tsx`: tabla de posiciones de la fase/grupo con resaltado y leyenda de clasificación condicionados a `lineaDeCorte > 0`.
  - `TarjetaEmpate.tsx`: visualización de empates detectados pendientes de resolución.
  - `PanelDesempateYCierre.tsx`: panel de acciones para resolver empates y cerrar la fase actual (habilitando el avance a la siguiente fase cuando corresponde).
- `hooks/`
  - `useFaseQueries.ts`: queries y mutaciones de fases, posiciones, bracket y cierre/desempate.
  - `useFormularioDesempate.ts`: gestión del formulario de desempate, manejo de errores y protección contra envíos duplicados.
  - `useTablaPosiciones.ts`: preparación y ordenamiento de datos de la tabla de posiciones.
- `service/`
  - `faseService.ts`: llamadas HTTP asociadas a fases, brackets, empates y cierre.
- `types/`
  - `fase.types.ts`: tipos de fases, tablas de posiciones, empates y uniones discriminadas del bracket (`RondaBracket` / `RondaIdaYVuelta`).
- `utils/`
  - `bracket.helpers.ts`: funciones auxiliares para construir, normalizar o interpretar datos del cuadro eliminatorio.
- `validators/`
  - `desempate.validator.ts`: validaciones para la resolución de empates.
- `index.ts`: punto de entrada público del módulo.

## Reglas y defensas principales

- **Cuadro de eliminación**: soporta rondas simples e ida y vuelta con columnas progresivas y conectores visuales entre cruces.
- **Línea de corte**: el marcado visual de puestos clasificatorios solo se activa cuando `lineaDeCorte > 0`.
- **Resolución de empates y cierre de fase**: se bloquea el cierre si hay empates sin resolver o si falla la consulta de empates, y se contemplan estados de carga/error antes de permitir acciones.