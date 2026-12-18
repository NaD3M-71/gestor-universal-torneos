import type { Enfrentamiento } from "@features/enfrentamientos/types/enfrentamiento.types";
import type { CruceIdaYVuelta, PartidoBracketItem } from "../types/fase.types";

/**
 * Adapta un partido del cuadro (`PartidoBracketItem`) al tipo `Enfrentamiento`
 */
export function aEnfrentamientoDesdeBracket(
  partido: PartidoBracketItem,
  faseId: number,
  instancia: string,
  tieneVuelta: boolean,
  vueltaDeId: number | null,
): Enfrentamiento {
  return {
    id: partido.id,
    faseId,
    instancia,
    equipoAId: partido.equipoA?.id ?? null,
    equipoBId: partido.equipoB?.id ?? null,
    equipoA: partido.equipoA,
    equipoB: partido.equipoB,
    resultadoA: partido.resultadoA,
    resultadoB: partido.resultadoB,
    ganadorId: partido.ganadorId,
    comentario: partido.comentario ?? null,
    siguienteId: partido.siguienteId,
    vueltaDeId,
    tieneVuelta,
    jugado: partido.ganadorId !== null,
  };
}

/**
 * Formatea el marcador de un partido o devuelve un texto alternativo si falta algún dato.
 */
export function formatearMarcador(
  resultadoA: number | null,
  resultadoB: number | null,
  textoSinMarcador = "Sin marcador",
): string {
  if (resultadoA === null || resultadoB === null) {
    return textoSinMarcador;
  }
  return `${resultadoA} - ${resultadoB}`;
}

/**
 * Busca en ida y vuelta el nombre del equipo que coincide con `cruce.ganadorId`.
 */
export function obtenerNombreGanadorSerie(cruce: CruceIdaYVuelta): string {
  const ganadorId = cruce.ganadorId;
  if (ganadorId === null) {
    return "";
  }

  const candidatos = [
    cruce.ida.equipoA,
    cruce.ida.equipoB,
    cruce.vuelta?.equipoA,
    cruce.vuelta?.equipoB,
  ];

  const encontrado = candidatos.find((eq) => eq?.id === ganadorId);
  return encontrado?.nombre ?? `Equipo #${ganadorId}`;
}

/**
 * Busca en un partido el nombre del equipo que coincide con `partido.ganadorId`.
 */
export function obtenerNombreGanadorEnfrentamiento(
  partido: PartidoBracketItem,
): string {
  const ganadorId = partido.ganadorId;
  if (ganadorId === null) {
    return "";
  }

  const candidatos = [partido.equipoA, partido.equipoB];

  const encontrado = candidatos.find((eq) => eq?.id === ganadorId);
  return encontrado?.nombre ?? `Equipo #${ganadorId}`;
}
