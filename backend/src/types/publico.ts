import type {
  EstadoTorneo,
  FormatoTorneo,
  SistemaPuntuacion,
} from '@prisma/enums';
import type { BracketTorneo } from './bracket';
import type { EnfrentamientoDeLista } from './enfrentamiento';
import type { FilaPosicion } from './posicion';

/**
 * Datos del torneo que ve cualquier visitante. No incluye al organizador
 * (creadorId): la vista pública no expone datos de cuenta.
 */
export interface TorneoDeVistaPublica {
  id: number;
  nombre: string;
  descripcion: string | null;
  formato: FormatoTorneo;
  sistemaPuntuacion: SistemaPuntuacion;
  cantidadParticipantes: number;
  cantidadGrupos: number | null;
  fechaInicio: Date | null;
  estado: EstadoTorneo;
  /** El campeón, una vez finalizado el torneo; null mientras tanto. */
  campeon: { id: number; nombre: string } | null;
}

/**
 * Una fase tal como la ve un visitante. Según el tipo viene una parte u otra;
 * lo que no corresponde (o todavía no empezó) es null:
 * - liga y grupos: posiciones (con grupo en cada fila) y enfrentamientos.
 * - eliminación: bracket.
 * - fase pendiente: nada de lo anterior.
 */
export interface FaseDeVistaPublica {
  id: number;
  tipo: string;
  orden: number;
  estado: string;
  idaYVuelta: boolean;
  lineaDeCorte: number | null;
  comentarioDesempate: string | null;
  posiciones: FilaPosicion[] | null;
  enfrentamientos: EnfrentamientoDeLista[] | null;
  bracket: BracketTorneo | null;
}

/** Respuesta de GET /api/publico/torneos/:torneoId. */
export interface VistaPublica {
  torneo: TorneoDeVistaPublica;
  /** Todas las fases, de la primera a la última. */
  fases: FaseDeVistaPublica[];
}
