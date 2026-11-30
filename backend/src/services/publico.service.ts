import { EstadoTorneo } from '@prisma/enums';
import * as enfrentamientoRepository from '@repositories/enfrentamiento.repository';
import * as torneoRepository from '@repositories/torneo.repository';
import { armarBracketDeFase } from '@services/bracket.service';
import { calcularTablaDeFase } from '@services/posicion.service';
import { AppError } from '../middlewares/errors/AppError';
import type { FasePublica } from '../types/fase';
import type {
  FaseDeVistaPublica,
  TorneoDeVistaPublica,
  VistaPublica,
} from '../types/publico';
import type { TorneoPublico } from '../types/torneo';

const ESTADO_FASE_PENDIENTE = 'pendiente';
const TIPO_FASE_ELIMINACION = 'eliminacion';

/** Un borrador o un torneo cancelado no se ve desde afuera. */
const ESTADOS_VISIBLES: EstadoTorneo[] = [
  EstadoTorneo.en_curso,
  EstadoTorneo.finalizado,
];

const datosDelTorneo = (torneo: TorneoPublico): TorneoDeVistaPublica => ({
  id: torneo.id,
  nombre: torneo.nombre,
  descripcion: torneo.descripcion,
  formato: torneo.formato,
  sistemaPuntuacion: torneo.sistemaPuntuacion,
  cantidadParticipantes: torneo.cantidadParticipantes,
  cantidadGrupos: torneo.cantidadGrupos,
  fechaInicio: torneo.fechaInicio,
  estado: torneo.estado,
  campeon: torneo.campeon ?? null,
});

/** Arma lo que se muestra de una fase según su tipo y si ya empezó. */
const armarFase = async (
  torneo: TorneoPublico,
  fase: FasePublica
): Promise<FaseDeVistaPublica> => {
  const base: FaseDeVistaPublica = {
    id: fase.id,
    tipo: fase.tipo,
    orden: fase.orden,
    estado: fase.estado,
    idaYVuelta: fase.idaYVuelta,
    lineaDeCorte: fase.lineaDeCorte,
    comentarioDesempate: fase.comentarioDesempate,
    posiciones: null,
    enfrentamientos: null,
    bracket: null,
  };

  if (fase.estado === ESTADO_FASE_PENDIENTE) {
    return base;
  }

  if (fase.tipo === TIPO_FASE_ELIMINACION) {
    return { ...base, bracket: await armarBracketDeFase(fase) };
  }

  const [{ filas }, enfrentamientos] = await Promise.all([
    calcularTablaDeFase(torneo.id, fase, torneo.sistemaPuntuacion),
    enfrentamientoRepository.listarEnfrentamientosDeFase(fase.id),
  ]);
  return { ...base, posiciones: filas, enfrentamientos };
};

/**
 * Vista pública de un torneo (7.1): el torneo y, por cada fase, su tabla y sus
 * partidos (liga y grupos) o su cuadro (eliminación). Solo lectura y sin
 * sesión: se accede por el id. Un torneo que no existe, en borrador o
 * cancelado responde 404.
 */
export const obtenerVistaPublica = async (
  torneoId: number
): Promise<VistaPublica> => {
  const torneo = await torneoRepository.buscarTorneoPorId(torneoId);

  if (torneo === null || !ESTADOS_VISIBLES.includes(torneo.estado)) {
    throw new AppError('Torneo no encontrado.', 404);
  }

  const fases = await Promise.all(
    (torneo.fases ?? []).map((fase) => armarFase(torneo, fase))
  );

  return { torneo: datosDelTorneo(torneo), fases };
};
