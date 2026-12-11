export type EstadoEnfrentamiento = "pendiente" | "jugado";

export interface EquipoEnfrentamiento {
  id: number;
  nombre: string;
  grupo?: number | null;
}

export interface Enfrentamiento {
  id: number;
  faseId: number;
  instancia: string | null;
  equipoAId: number | null;
  equipoBId: number | null;
  equipoA?: EquipoEnfrentamiento | null;
  equipoB?: EquipoEnfrentamiento | null;
  resultadoA: number | null;
  resultadoB: number | null;
  ganadorId: number | null;
  comentario: string | null;
  siguienteId?: number | null;
  vueltaDeId?: number | null;
  tieneVuelta?: boolean;
  jugado?: boolean;
}

export interface ListadoEnfrentamientos {
  faseId: number;
  enfrentamientos: Enfrentamiento[];
}

export interface CargarResultadoDTO {
  ganadorId?: number;
  empate?: boolean;
  resultadoA?: number;
  resultadoB?: number;
  comentario?: string | null;
}

export interface FiltrosEnfrentamientos {
  faseId?: number;
  instancia?: string;
}
