import type { Enfrentamiento } from "@features/enfrentamientos/types/enfrentamiento.types";
import type {
  BracketTorneo,
  FilaPosicion,
  TipoFase,
} from "@features/fases/types/fase.types";
import type {
  EstadoFase,
  EstadoTorneo,
  FormatoTorneo,
  SistemaPuntuacion,
} from "@features/torneos";

export interface CampeonVistaPublica {
  id: number;
  nombre: string;
}

export interface TorneoDeVistaPublica {
  id: number;
  nombre: string;
  descripcion: string | null;
  formato: FormatoTorneo;
  sistemaPuntuacion: SistemaPuntuacion;
  cantidadParticipantes: number;
  cantidadGrupos: number | null;
  fechaInicio: string | null;
  estado: EstadoTorneo;
  campeon: CampeonVistaPublica | null;
}

export interface FaseDeVistaPublica {
  id: number;
  tipo: TipoFase;
  orden: number;
  estado: EstadoFase;
  idaYVuelta: boolean;
  lineaDeCorte: number | null;
  comentarioDesempate: string | null;
  posiciones: FilaPosicion[] | null;
  enfrentamientos: Enfrentamiento[] | null;
  bracket: BracketTorneo | null;
}

export interface VistaPublica {
  torneo: TorneoDeVistaPublica;
  fases: FaseDeVistaPublica[];
}
