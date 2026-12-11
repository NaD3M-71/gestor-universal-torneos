import React, { useState } from "react";
import { Link } from "react-router-dom";
import type { EstadoTorneo, Torneo } from "../types/torneo.types";
import {
  copiarEnlacePublicoTorneo,
  obtenerUrlPublicaTorneo,
} from "../utils/enlacePublico";

interface ModalDetalleTorneoProps {
  torneo: Torneo;
  onClose: () => void;
}

const headerByEstado: Record<
  EstadoTorneo,
  { bg: string; text: string; title: string }
> = {
  borrador: {
    bg: "bg-alerta",
    text: "text-grafito",
    title: "📋 Detalle del Torneo (Borrador)",
  },
  en_curso: {
    bg: "bg-verdeVictoria",
    text: "text-neutroClaro",
    title: "⚡ Torneo en Curso",
  },
  finalizado: {
    bg: "bg-azulAcero",
    text: "text-neutroClaro",
    title: "🏆 Torneo Finalizado",
  },
  cancelado: {
    bg: "bg-peligro",
    text: "text-neutroClaro",
    title: "🚫 Torneo Cancelado",
  },
};

export const ModalDetalleTorneo: React.FC<ModalDetalleTorneoProps> = ({
  torneo,
  onClose,
}) => {
  const [copiado, setCopiado] = useState(false);
  const [errorCopia, setErrorCopia] = useState<string | null>(null);

  const header = headerByEstado[torneo.estado];
  const tieneVistaPublica =
    torneo.estado === "en_curso" || torneo.estado === "finalizado";
  const rutaPublica = `/torneos/${torneo.id}/ver`;
  const urlPublica = obtenerUrlPublicaTorneo(torneo.id);

  const handleCopiarEnlace = async () => {
    setErrorCopia(null);
    const { ok } = await copiarEnlacePublicoTorneo(torneo.id);
    if (!ok) {
      setErrorCopia(
        "No se pudo copiar automáticamente. Copiá el enlace manual.",
      );
      return;
    }
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-grafito/65 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-2xl overflow-hidden rounded-xl border border-grafito/15 bg-neutroClaro text-grafito shadow-2xl">
        <div
          className={`flex items-center justify-between px-6 py-4 ${header.bg} ${header.text}`}
        >
          <h3 className="text-lg font-bold">{header.title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg px-2 py-1 text-lg font-bold transition hover:opacity-80"
          >
            ✕
          </button>
        </div>

        <div className="max-h-[80vh] space-y-6 overflow-y-auto p-6">
          <div>
            <h4 className="text-2xl font-bold text-grafito">{torneo.nombre}</h4>
            <p className="mt-1 text-sm text-grafito/75">
              {torneo.descripcion || "Sin descripción."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-lg border border-grafito/15 bg-grafito/3 p-4 text-sm sm:grid-cols-2">
            <div>
              <span className="block text-grafito/65">Formato:</span>
              <span className="font-semibold capitalize text-grafito">
                {torneo.formato.replaceAll("_", " ")}
              </span>
            </div>
            <div>
              <span className="block text-grafito/65">Puntuación:</span>
              <span className="font-semibold capitalize text-grafito">
                {torneo.sistemaPuntuacion.replaceAll("_", " ")}
              </span>
            </div>
            <div>
              <span className="block text-grafito/65">Participantes:</span>
              <span className="font-semibold text-grafito">
                {torneo.cantidadParticipantes} equipos
              </span>
            </div>
            <div>
              <span className="block text-grafito/65">Fecha de Inicio:</span>
              <span className="font-semibold text-grafito">
                {torneo.fechaInicio
                  ? new Date(torneo.fechaInicio).toLocaleDateString()
                  : "No definida"}
              </span>
            </div>
          </div>

          {tieneVistaPublica && (
            <div className="space-y-3 rounded-lg border border-azulAcero/25 bg-azulAcero/8 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h5 className="text-sm font-bold text-grafito">
                    Enlace público del torneo
                  </h5>
                  <p className="text-xs text-grafito/70">
                    Compartí el fixture, las posiciones y el cuadro en modo solo
                    lectura.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopiarEnlace()}
                    className="rounded-lg bg-azulAcero px-3 py-1.5 text-xs font-semibold text-neutroClaro transition hover:opacity-95"
                  >
                    {copiado ? "¡Enlace copiado!" : "Copiar enlace"}
                  </button>

                  <Link
                    to={rutaPublica}
                    onClick={onClose}
                    className="rounded-lg border border-grafito/20 bg-neutroClaro px-3 py-1.5 text-xs font-semibold text-grafito transition hover:bg-grafito/5"
                  >
                    Ver fixture completo
                  </Link>
                </div>
              </div>

              <input
                type="text"
                readOnly
                value={urlPublica}
                aria-label="Enlace público del torneo"
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-lg border border-grafito/20 bg-neutroClaro px-3 py-1.5 font-mono text-xs text-grafito"
              />

              {errorCopia && (
                <p className="text-xs font-medium text-peligro">{errorCopia}</p>
              )}
            </div>
          )}

          {torneo.estado === "en_curso" && (
            <div className="rounded-lg border border-verdeVictoria/30 bg-verdeVictoria/10 p-4 text-xs text-grafito">
              ⚡ <strong>Competencia en marcha:</strong> La configuración y los
              equipos ya están bloqueados. Usá <strong>"Administrar"</strong>{" "}
              desde la tabla para cargar resultados, ver posiciones y avanzar de
              fase.
            </div>
          )}

          {torneo.estado === "borrador" && (
            <div className="rounded-lg border border-alerta/40 bg-alerta/15 p-4 text-xs text-grafito">
              ⚠️ <strong>Borrador activo:</strong> Las fases están creadas en
              estado pendiente. Usá <strong>"Configurar"</strong> desde la tabla
              para inscribir equipos y asignar grupos antes de iniciar el
              torneo.
            </div>
          )}

          {torneo.estado === "finalizado" && (
            <div className="rounded-lg border border-dorado/60 bg-dorado/20 p-4">
              <h5 className="mb-1 text-sm font-bold text-grafito">
                Podio / Campeón
              </h5>
              <p className="text-sm text-grafito/90">
                🥇 Campeón:{" "}
                <span className="font-bold">
                  {torneo.campeon?.nombre ?? "Definido"}
                </span>
              </p>
            </div>
          )}

          {torneo.estado === "cancelado" && (
            <div className="rounded-lg border border-peligro/30 bg-peligro/10 p-4">
              <h5 className="mb-1 text-sm font-bold text-peligro">
                Estado de Cancelación
              </h5>
              <p className="text-xs text-grafito/80">
                Este torneo fue cancelado y no continuará disputándose.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-grafito/10 bg-grafito/3 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-grafito/20 bg-neutroClaro px-4 py-2 text-sm font-medium text-grafito transition hover:bg-grafito/5"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
