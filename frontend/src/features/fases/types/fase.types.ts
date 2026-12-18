import type { EstadoFase, SistemaPuntuacion, Torneo } from "@features/torneos";
import type { EquipoEnfrentamiento } from "@features/enfrentamientos";

/**
 * Modalidades de fase soportadas por el motor del torneo. Se deja `| string`
 * como respaldo por si el backend agrega variantes en el futuro.
 */
export type TipoFase = "liga" | "grupos" | "eliminacion" | string;

/**
 * Representa datos completos de una etapa dentro de un torneo (por ejemplo: Fase 1 de grupos y
 * Fase 2 de eliminación). `lineaDeCorte` indica cuántos clasifican por tabla/grupo,
 * e `idaYVuelta` define si las series eliminatorias se juegan a dos partidos.
 */
export interface FaseDetalle {
  id: number;
  torneoId: number;
  tipo: TipoFase;
  orden: number;
  estado: EstadoFase; // "pendiente" | "activa" | "cerrada";
  lineaDeCorte: number | null;
  idaYVuelta: boolean;
  comentarioDesempate: string | null;
}

/**
 * Fila de una tabla de posiciones para fases de puntos (`liga` o `grupos`).
 * `ventajaDesempate` refleja el ajuste aplicado cuando hubo desempate manual.
 */
export interface FilaPosicion {
  posicion: number;
  equipoId: number;
  nombre: string;
  grupo: number | null;
  pj: number;
  pg: number;
  pe: number;
  pp: number;
  puntos: number;
  aFavor: number;
  enContra: number;
  diferencia: number;
  ventajaDesempate: number;
}

/**
 * Respuesta de posiciones de una fase, incluyendo el sistema de puntuación
 * vigente y el comentario de desempate si se resolvió alguno.
 */
export interface TablaPosiciones {
  faseId: number;
  sistemaPuntuacion: SistemaPuntuacion; // "ganada_perdida" | "futbol_clasico" | "sistema_alternativo";
  posiciones: FilaPosicion[];
  comentarioDesempate: string | null;
}

/**
 * Resultado de un cruce entre equipos involucrados en un empate, usado como
 * referencia contextual para decidir el orden de desempate.
 */
export interface EnfrentamientoDirecto {
  id: number;
  instancia: string | null;
  equipoAId: number | null;
  equipoBId: number | null;
  resultadoA: number | null;
  resultadoB: number | null;
  ganadorId: number | null;
  comentario: string | null;
}

/**
 * Bloque de equipos empatados en puntos dentro de un rango de posiciones
 * (`desdePosicion` a `hastaPosicion`) que requiere definición manual.
 */
export interface EmpateRelevante {
  grupo: number | null;
  desdePosicion: number;
  hastaPosicion: number;
  puntos: number;
  equipos: FilaPosicion[];
  directos: EnfrentamientoDirecto[];
}

/**
 * Resumen de empates pendientes de resolver para poder cerrar la fase.
 */
export interface EmpatesDeFase {
  faseId: number;
  lineaDeCorte: number;
  empates: EmpateRelevante[];
}

/**
 * Un partido individual dentro de un cuadro eliminatorio.
 * `esBye` indica avance automático sin rival; `siguienteId` y `ladoSiguiente`
 * señalan a qué cruce y posición (`A` o `B`) avanza el ganador.
 */
export interface PartidoBracketItem {
  id: number;
  numeroEnRonda: number;
  equipoA: EquipoEnfrentamiento | null;
  equipoB: EquipoEnfrentamiento | null;
  resultadoA: number | null;
  resultadoB: number | null;
  ganadorId: number | null;
  siguienteId: number | null;
  ladoSiguiente: "A" | "B" | null;
  esBye: boolean;
  comentario: string | null;
}

/**
 * Ronda de un cuadro eliminatorio a partido único (ej: Cuartos, Semifinal, Final).
 */
export interface RondaBracket {
  ronda: number;
  instancia: string;
  partidos: PartidoBracketItem[];
}

/**
 * Serie eliminatoria compuesta por partido de ida y (cuando aplica) vuelta,
 * junto con el ID del equipo que avanza en la serie.
 */
export interface CruceIdaYVuelta {
  numeroEnRonda: number;
  ida: PartidoBracketItem;
  vuelta: PartidoBracketItem | null;
  ganadorId: number | null;
}

/**
 * Ronda de un cuadro eliminatorio jugado a ida y vuelta.
 */
export interface RondaIdaYVuelta {
  ronda: number;
  instancia: string;
  cruces: CruceIdaYVuelta[];
}

/**
 * Unión discriminada por `idaYVuelta`: permite que TypeScript sepa si cada
 * ronda tiene `partidos` (partido único) o `cruces` (ida y vuelta).
 */
export type BracketTorneo =
  | {
      faseId: number;
      estado: EstadoFase;
      idaYVuelta: false;
      rondas: RondaBracket[];
    }
  | {
      faseId: number;
      estado: EstadoFase;
      idaYVuelta: true;
      rondas: RondaIdaYVuelta[];
    };

/**
 * Payload enviado al resolver un empate manual en una fase.
 */
export interface ResolverDesempateDTO {
  orden: number[];
  comentario?: string | null;
}

/**
 * Respuesta al guardar un desempate: devuelve la fase actualizada y los
 * empates que aún pudieran quedar pendientes.
 */
export interface ResultadoDesempate {
  fase: FaseDetalle;
  empates: EmpateRelevante[];
}

/**
 * Respuesta al cerrar una fase: incluye la siguiente fase si se activó una,
 * o el torneo actualizado (con campeón) si era la última etapa.
 */
export interface FaseCerradaRespuesta {
  fase: FaseDetalle;
  faseSiguiente: FaseDetalle | null;
  torneo: Torneo | null;
}
