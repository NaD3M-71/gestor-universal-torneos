import type { EstadoFase, SistemaPuntuacion, Torneo } from "@features/torneos";
import type { EquipoEnfrentamiento } from "@features/enfrentamientos";

export type TipoFase = "liga" | "grupos" | "eliminacion" | string;

export interface FaseDetalle {
  id: number;
  torneoId: number;
  tipo: TipoFase;
  orden: number;
  estado: EstadoFase;
  lineaDeCorte: number | null;
  idaYVuelta: boolean;
  comentarioDesempate: string | null;
}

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

export interface TablaPosiciones {
  faseId: number;
  sistemaPuntuacion: SistemaPuntuacion;
  posiciones: FilaPosicion[];
  comentarioDesempate: string | null;
}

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

export interface EmpateRelevante {
  grupo: number | null;
  desdePosicion: number;
  hastaPosicion: number;
  puntos: number;
  equipos: FilaPosicion[];
  directos: EnfrentamientoDirecto[];
}

export interface EmpatesDeFase {
  faseId: number;
  lineaDeCorte: number;
  empates: EmpateRelevante[];
}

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
}

export interface RondaBracket {
  ronda: number;
  instancia: string;
  partidos: PartidoBracketItem[];
}

export interface CruceIdaYVuelta {
  numeroEnRonda: number;
  ida: PartidoBracketItem;
  vuelta: PartidoBracketItem | null;
  ganadorId: number | null;
}

export interface RondaIdaYVuelta {
  ronda: number;
  instancia: string;
  cruces: CruceIdaYVuelta[];
}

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

export interface ResolverDesempateDTO {
  orden: number[];
  comentario?: string | null;
}

export interface ResultadoDesempate {
  fase: FaseDetalle;
  empates: EmpateRelevante[];
}

export interface FaseCerradaRespuesta {
  fase: FaseDetalle;
  faseSiguiente: FaseDetalle | null;
  torneo: Torneo | null;
}
