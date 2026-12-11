import { afterEach, describe, expect, it, vi } from "vitest";
import {
  copiarAlPortapapeles,
  copiarEnlacePublicoTorneo,
  obtenerUrlPublicaTorneo,
} from "@features/torneos/utils/enlacePublico";

describe("enlacePublico utils", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("construye la URL pública del torneo a partir de window.location.origin", () => {
    expect(obtenerUrlPublicaTorneo(42)).toBe(
      `${window.location.origin}/torneos/42/ver`,
    );
  });

  it("copia al portapapeles y devuelve true cuando writeText resuelve", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    const resultado = await copiarAlPortapapeles(
      "http://localhost:5173/torneos/7/ver",
    );

    expect(writeText).toHaveBeenCalledWith(
      "http://localhost:5173/torneos/7/ver",
    );
    expect(resultado).toBe(true);
  });

  it("devuelve false si navigator.clipboard no está disponible o writeText falla", async () => {
    vi.stubGlobal("navigator", {});
    expect(await copiarAlPortapapeles("test")).toBe(false);

    const writeText = vi.fn().mockRejectedValue(new Error("Permiso denegado"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    expect(await copiarAlPortapapeles("test")).toBe(false);
  });

  it("copia el enlace público del torneo y retorna ok y url", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    const expectedUrl = `${window.location.origin}/torneos/15/ver`;
    const res = await copiarEnlacePublicoTorneo(15);

    expect(res).toEqual({ ok: true, url: expectedUrl });
    expect(writeText).toHaveBeenCalledWith(expectedUrl);
  });
});
