import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as enfrentamientoRepository from '@repositories/enfrentamiento.repository';
import * as torneoRepository from '@repositories/torneo.repository';
import { armarBracketDeFase } from '@services/bracket.service';
import { calcularTablaDeFase } from '@services/posicion.service';
import { obtenerVistaPublica } from '@services/publico.service';
import { AppError } from '../../src/middlewares/errors/AppError';
import type { BracketTorneo } from '../../src/types/bracket';
import type { EnfrentamientoDeLista } from '../../src/types/enfrentamiento';
import type { FasePublica } from '../../src/types/fase';
import type { FilaPosicion } from '../../src/types/posicion';
import type { TorneoPublico } from '../../src/types/torneo';

// Se reemplazan los repositorios (sin base de datos) y los servicios que ya
// tienen sus propios tests.
vi.mock('@repositories/torneo.repository', () => ({
  buscarTorneoPorId: vi.fn(),
}));
vi.mock('@repositories/enfrentamiento.repository', () => ({
  listarEnfrentamientosDeFase: vi.fn(),
}));
vi.mock('@services/bracket.service', () => ({
  armarBracketDeFase: vi.fn(),
}));
vi.mock('@services/posicion.service', () => ({
  calcularTablaDeFase: vi.fn(),
}));

const buscarTorneoMock = vi.mocked(torneoRepository.buscarTorneoPorId);
const enfrentamientosMock = vi.mocked(
  enfrentamientoRepository.listarEnfrentamientosDeFase
);
const bracketMock = vi.mocked(armarBracketDeFase);
const tablaMock = vi.mocked(calcularTablaDeFase);

const TORNEO_ID = 1;

const fase = (extra: Partial<FasePublica> = {}): FasePublica => ({
  id: 10,
  torneoId: TORNEO_ID,
  tipo: 'liga',
  orden: 1,
  estado: 'activa',
  lineaDeCorte: null,
  idaYVuelta: false,
  comentarioDesempate: null,
  ...extra,
});

const torneo = (extra: Partial<TorneoPublico> = {}): TorneoPublico => ({
  id: TORNEO_ID,
  creadorId: 7,
  nombre: 'Liga barrial',
  descripcion: null,
  formato: 'liga_simple',
  sistemaPuntuacion: 'futbol_clasico',
  cantidadParticipantes: 4,
  cantidadGrupos: null,
  fechaInicio: null,
  estado: 'en_curso',
  campeonId: null,
  campeon: null,
  fases: [fase()],
  ...extra,
});

const fila = (equipoId: number, posicion: number): FilaPosicion => ({
  posicion,
  equipoId,
  nombre: `Equipo ${equipoId}`,
  grupo: null,
  pj: 1,
  pg: 1,
  pe: 0,
  pp: 0,
  puntos: 3,
  aFavor: 0,
  enContra: 0,
  diferencia: 0,
  ventajaDesempate: 0,
});

const partido: EnfrentamientoDeLista = {
  id: 100,
  faseId: 10,
  instancia: 'fecha_1',
  equipoA: { id: 1, nombre: 'Equipo 1' },
  equipoB: { id: 2, nombre: 'Equipo 2' },
  resultadoA: null,
  resultadoB: null,
  ganadorId: null,
  comentario: null,
};

const BRACKET: BracketTorneo = {
  faseId: 11,
  estado: 'activa',
  idaYVuelta: false,
  rondas: [],
};

/** Ejecuta obtenerVistaPublica y devuelve el error que lanza (falla si no lanza). */
const errorAlObtener = async (): Promise<AppError> => {
  try {
    await obtenerVistaPublica(TORNEO_ID);
  } catch (error) {
    return error as AppError;
  }
  throw new Error('Se esperaba que obtenerVistaPublica lanzara un error.');
};

describe('obtenerVistaPublica', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    buscarTorneoMock.mockResolvedValue(torneo());
    tablaMock.mockResolvedValue({
      filas: [fila(1, 1), fila(2, 2)],
      jugados: [],
    });
    enfrentamientosMock.mockResolvedValue([partido]);
    bracketMock.mockResolvedValue(BRACKET);
  });

  it('busca el torneo por id, sin pedir sesión', async () => {
    await obtenerVistaPublica(TORNEO_ID);

    expect(buscarTorneoMock).toHaveBeenCalledWith(TORNEO_ID);
  });

  it('devuelve los datos del torneo sin el organizador', async () => {
    const vista = await obtenerVistaPublica(TORNEO_ID);

    expect(vista.torneo).toMatchObject({
      id: TORNEO_ID,
      nombre: 'Liga barrial',
      formato: 'liga_simple',
      estado: 'en_curso',
      campeon: null,
    });
    expect(vista.torneo).not.toHaveProperty('creadorId');
    expect(vista.torneo).not.toHaveProperty('fases');
  });

  it('en una liga trae la tabla y los partidos, sin cuadro', async () => {
    const vista = await obtenerVistaPublica(TORNEO_ID);

    expect(vista.fases).toHaveLength(1);
    expect(vista.fases[0]).toMatchObject({
      id: 10,
      tipo: 'liga',
      posiciones: [fila(1, 1), fila(2, 2)],
      enfrentamientos: [partido],
      bracket: null,
    });
    expect(tablaMock).toHaveBeenCalledWith(
      TORNEO_ID,
      expect.objectContaining({ id: 10 }),
      'futbol_clasico'
    );
    expect(enfrentamientosMock).toHaveBeenCalledWith(10);
    expect(bracketMock).not.toHaveBeenCalled();
  });

  it('en una eliminación trae el cuadro, sin tabla ni lista de partidos', async () => {
    const eliminatoria = fase({ id: 11, tipo: 'eliminacion' });
    buscarTorneoMock.mockResolvedValue(
      torneo({ formato: 'eliminacion_simple', fases: [eliminatoria] })
    );

    const vista = await obtenerVistaPublica(TORNEO_ID);

    expect(vista.fases[0]).toMatchObject({
      tipo: 'eliminacion',
      posiciones: null,
      enfrentamientos: null,
      bracket: BRACKET,
    });
    expect(bracketMock).toHaveBeenCalledWith(eliminatoria);
    expect(tablaMock).not.toHaveBeenCalled();
    expect(enfrentamientosMock).not.toHaveBeenCalled();
  });

  it('en grupos devuelve las posiciones con el grupo de cada fila', async () => {
    buscarTorneoMock.mockResolvedValue(
      torneo({
        formato: 'grupos_eliminatorias',
        fases: [fase({ tipo: 'grupos' })],
      })
    );
    tablaMock.mockResolvedValue({
      filas: [{ ...fila(1, 1), grupo: 1 }],
      jugados: [],
    });

    const vista = await obtenerVistaPublica(TORNEO_ID);

    expect(vista.fases[0]?.posiciones?.[0]?.grupo).toBe(1);
  });

  it('una fase pendiente va sin datos y sin consultar nada', async () => {
    buscarTorneoMock.mockResolvedValue(
      torneo({ fases: [fase({ estado: 'pendiente' })] })
    );

    const vista = await obtenerVistaPublica(TORNEO_ID);

    expect(vista.fases[0]).toMatchObject({
      estado: 'pendiente',
      posiciones: null,
      enfrentamientos: null,
      bracket: null,
    });
    expect(tablaMock).not.toHaveBeenCalled();
    expect(enfrentamientosMock).not.toHaveBeenCalled();
    expect(bracketMock).not.toHaveBeenCalled();
  });

  it('en una liguilla trae la liga cerrada y la eliminatoria, en orden', async () => {
    buscarTorneoMock.mockResolvedValue(
      torneo({
        formato: 'liguilla_eliminacion',
        fases: [
          fase({ estado: 'cerrada', lineaDeCorte: 4 }),
          fase({ id: 11, tipo: 'eliminacion', orden: 2 }),
        ],
      })
    );

    const vista = await obtenerVistaPublica(TORNEO_ID);

    expect(vista.fases.map((f) => f.tipo)).toEqual(['liga', 'eliminacion']);
    expect(vista.fases[0]?.posiciones).not.toBeNull();
    expect(vista.fases[1]?.bracket).toEqual(BRACKET);
  });

  it('un torneo finalizado trae su campeón', async () => {
    buscarTorneoMock.mockResolvedValue(
      torneo({
        estado: 'finalizado',
        campeonId: 1,
        campeon: { id: 1, nombre: 'Equipo 1' },
        fases: [fase({ estado: 'cerrada' })],
      })
    );

    const vista = await obtenerVistaPublica(TORNEO_ID);

    expect(vista.torneo.estado).toBe('finalizado');
    expect(vista.torneo.campeon).toEqual({ id: 1, nombre: 'Equipo 1' });
  });

  it('responde 404 si el torneo no existe', async () => {
    buscarTorneoMock.mockResolvedValue(null);

    const error = await errorAlObtener();

    expect(error.statusCode).toBe(404);
  });

  it.each(['borrador', 'cancelado'] as const)(
    'responde 404 si el torneo está en %s',
    async (estado) => {
      buscarTorneoMock.mockResolvedValue(torneo({ estado }));

      const error = await errorAlObtener();

      expect(error.statusCode).toBe(404);
      expect(tablaMock).not.toHaveBeenCalled();
    }
  );
});
