import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { obtenerVistaPublica } from '@services/publico.service';
import app from '../../src/app';
import { AppError } from '../../src/middlewares/errors/AppError';
import type { VistaPublica } from '../../src/types/publico';

// Prueba de la 7.4: la vista pública no permite escribir. Se levanta la app
// real (rutas y middlewares) y se le pide por HTTP, sin base de datos: el
// servicio de la vista y el cliente de la base se reemplazan.
// config/env exige estas variables al cargarse; vi.hoisted las deja listas
// antes de que se importe la app.
vi.hoisted(() => {
  process.env.DATABASE_URL ??= 'postgresql://prueba';
  process.env.JWT_SECRET ??= 'secreto-de-prueba';
});
vi.mock('@services/publico.service', () => ({
  obtenerVistaPublica: vi.fn(),
}));
vi.mock('../../src/infrastructure/database', () => ({ prisma: {} }));

const obtenerVistaMock = vi.mocked(obtenerVistaPublica);

const VISTA: VistaPublica = {
  torneo: {
    id: 1,
    nombre: 'Liga barrial',
    descripcion: null,
    formato: 'liga_simple',
    sistemaPuntuacion: 'futbol_clasico',
    cantidadParticipantes: 4,
    cantidadGrupos: null,
    fechaInicio: null,
    estado: 'en_curso',
    campeon: null,
  },
  fases: [],
};

let servidor: Server;
let base: string;

beforeAll(async () => {
  await new Promise<void>((listo) => {
    servidor = app.listen(0, () => {
      listo();
    });
  });
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

afterAll(() => {
  servidor.close();
});

beforeEach(() => {
  obtenerVistaMock.mockReset();
  obtenerVistaMock.mockResolvedValue(VISTA);
});

describe('vista pública: lectura', () => {
  it('se puede leer sin sesión', async () => {
    const respuesta = await fetch(`${base}/api/publico/torneos/1`);

    expect(respuesta.status).toBe(200);
    expect(await respuesta.json()).toEqual(VISTA);
    expect(obtenerVistaMock).toHaveBeenCalledWith(1);
  });

  it('responde 400 si el id del torneo no es válido', async () => {
    const respuesta = await fetch(`${base}/api/publico/torneos/abc`);

    expect(respuesta.status).toBe(400);
    expect(obtenerVistaMock).not.toHaveBeenCalled();
  });

  it('responde 404 si el torneo no existe o no es visible', async () => {
    obtenerVistaMock.mockRejectedValue(
      new AppError('Torneo no encontrado.', 404)
    );

    const respuesta = await fetch(`${base}/api/publico/torneos/99`);

    expect(respuesta.status).toBe(404);
  });
});

describe('vista pública: no permite escribir', () => {
  const RUTAS = [
    '/api/publico',
    '/api/publico/torneos',
    '/api/publico/torneos/1',
    '/api/publico/torneos/1/enfrentamientos/1/resultado',
    '/api/publico/torneos/1/fases/1/cerrar',
  ];
  const METODOS = ['POST', 'PUT', 'PATCH', 'DELETE'];

  it.each(
    RUTAS.flatMap((ruta) => METODOS.map((metodo) => [metodo, ruta] as const))
  )('%s %s no está disponible (404)', async (metodo, ruta) => {
    const respuesta = await fetch(`${base}${ruta}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ganadorId: 1 }),
    });

    expect(respuesta.status).toBe(404);
    expect(obtenerVistaMock).not.toHaveBeenCalled();
  });
});

describe('las rutas del organizador siguen pidiendo sesión', () => {
  const ESCRITURAS = [
    ['POST', '/api/torneos'],
    ['PATCH', '/api/torneos/1/iniciar'],
    ['PUT', '/api/torneos/1/enfrentamientos/1/resultado'],
    ['PATCH', '/api/torneos/1/fases/1/cerrar'],
    ['GET', '/api/torneos/1/posiciones'],
    ['GET', '/api/torneos/1/bracket'],
  ] as const;

  it.each(ESCRITURAS)('%s %s responde 401 sin sesión', async (metodo, ruta) => {
    const respuesta = await fetch(`${base}${ruta}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      ...(metodo === 'GET' ? {} : { body: '{}' }),
    });

    expect(respuesta.status).toBe(401);
  });
});
