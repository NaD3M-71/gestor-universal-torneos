import type { SistemaPuntuacion } from "@features/torneos/types/torneo.types";
import { useFormularioResultado } from "../hooks/useFormularioResultado";
import type {
  CargarResultadoDTO,
  Enfrentamiento,
} from "../types/enfrentamiento.types";
import type { ModoCargaResultado } from "../validators/enfrentamiento.validator";

export interface ModalCargarResultadoProps {
  enfrentamiento: Enfrentamiento | null;
  modo: ModoCargaResultado;
  sistemaPuntuacion?: SistemaPuntuacion;
  enviando?: boolean;
  onCerrar: () => void;
  onGuardar: (
    enfrentamientoId: number,
    payload: CargarResultadoDTO,
  ) => Promise<void> | void;
}

interface ContenidoModalProps extends Omit<
  ModalCargarResultadoProps,
  "enfrentamiento" | "enviando"
> {
  enfrentamiento: Enfrentamiento;
  enviando: boolean;
}

/**
 * Modal que presenta el formulario para cargar o editar el resultado de un
 * enfrentamiento, adaptando sus opciones según `modo` y `sistemaPuntuacion`.
 */
function ContenidoModalResultado({
  enfrentamiento,
  modo,
  sistemaPuntuacion,
  enviando = false,
  onCerrar,
  onGuardar,
}: ContenidoModalProps) {
  // Delega estado del formulario, validación Zod y submit al hook `useFormularioResultado`
  const {
    form,
    errores,
    confirmado,
    permiteEmpate,
    nombreA,
    nombreB,
    tieneMarcador,
    textoResultado,
    avisoMarcador,
    setResultado,
    setMarcadorA,
    setMarcadorB,
    setComentario,
    handleSubmit,
  } = useFormularioResultado({
    enfrentamiento,
    modo,
    sistemaPuntuacion,
    onGuardar,
  });

  if (!enfrentamiento) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-grafito/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-grafito/15 bg-neutroClaro text-grafito shadow-2xl">
        {/* Encabezado con título, cruce (`A vs B`) y botón de cierre */}
        <div className="flex items-start justify-between gap-2 bg-azulAcero px-6 py-4 text-neutroClaro">
          <div>
            <h3 className="text-lg font-bold">Cargar resultado</h3>
            <p className="text-sm text-neutroClaro/85">
              {nombreA} vs {nombreB}
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            disabled={enviando}
            aria-label="Cerrar modal"
            className="rounded-lg px-2 py-1 text-sm font-bold transition hover:bg-neutroClaro/15 disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* En "ida_serie" se oculta la selección de ganador/avance; en otros modos se muestra */}
          {modo !== "ida_serie" && (
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-grafito">
                {modo === "eliminacion"
                  ? "Equipo que avanza"
                  : "Resultado del partido"}
              </label>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm text-grafito">
                  <input
                    type="radio"
                    name="resultado"
                    value="equipoA"
                    checked={form.resultado === "equipoA"}
                    onChange={() => setResultado("equipoA")}
                    className="accent-azulAcero"
                  />
                  <span>Gana {nombreA}</span>
                </label>

                <label className="flex items-center gap-2 text-sm text-grafito">
                  <input
                    type="radio"
                    name="resultado"
                    value="equipoB"
                    checked={form.resultado === "equipoB"}
                    onChange={() => setResultado("equipoB")}
                    className="accent-azulAcero"
                  />
                  <span>Gana {nombreB}</span>
                </label>

                {/* La opción "Empate" solo aparece si `permiteEmpate` es verdadero */}
                {permiteEmpate && (
                  <label className="flex items-center gap-2 text-sm text-grafito">
                    <input
                      type="radio"
                      name="resultado"
                      value="empate"
                      checked={form.resultado === "empate"}
                      onChange={() => setResultado("empate")}
                      className="accent-azulAcero"
                    />
                    <span>Empate</span>
                  </label>
                )}
              </div>
              {errores.resultado && (
                <p className="text-xs font-medium text-peligro">
                  {errores.resultado}
                </p>
              )}
            </div>
          )}

          {/* Marcadores numéricos de ambos equipos */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-grafito/80">
                Marcador {nombreA}
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={form.marcadorA}
                onChange={(e) => setMarcadorA(e.target.value)}
                placeholder="Opcional"
                className="mt-1 w-full rounded-lg border border-grafito/20 bg-neutroClaro px-3 py-2 text-sm text-grafito"
              />
              {errores.marcadorA && (
                <p className="mt-1 text-xs font-medium text-peligro">
                  {errores.marcadorA}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700">
                Marcador {nombreB}
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={form.marcadorB}
                onChange={(e) => setMarcadorB(e.target.value)}
                placeholder="Opcional"
                className="mt-1 w-full rounded-lg border border-grafito/20 bg-neutroClaro px-3 py-2 text-sm text-grafito"
              />
              {errores.marcadorB && (
                <p className="mt-1 text-xs font-medium text-peligro">
                  {errores.marcadorB}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700">
              Comentario (opcional)
            </label>
            <input
              type="text"
              maxLength={250}
              value={form.comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Ej: Definido por penales/alargue/etc."
              className="mt-1 w-full rounded-lg border border-grafito/20 bg-neutroClaro px-3 py-2 text-sm text-grafito"
            />
            {errores.comentario && (
              <p className="mt-1 text-xs font-medium text-peligro">
                {errores.comentario}
              </p>
            )}
          </div>

          {confirmado && (
            <div className="space-y-1.5 rounded-lg border border-azulAcero/30 bg-azulAcero/10 p-3 text-xs text-grafito">
              <p className="font-bold text-grafito">
                Revisá y confirmá el resultado antes de guardar:
              </p>
              <p>
                <strong>Resolución:</strong> {textoResultado}
              </p>
              <p>
                <strong>Marcador:</strong>{" "}
                {tieneMarcador
                  ? `${nombreA} ${form.marcadorA.trim()} - ${form.marcadorB.trim()} ${nombreB}`
                  : form.resultado === "empate"
                    ? "0 - 0 (por defecto en empate sin marcador)"
                    : "Sin marcador"}
              </p>
              {form.comentario.trim() !== "" && (
                <p>
                  <strong>Comentario:</strong> {form.comentario.trim()}
                </p>
              )}
              {avisoMarcador && (
                <p className="rounded border border-dorado/60 bg-dorado/20 p-2 font-medium text-grafito">
                  {avisoMarcador}
                </p>
              )}
            </div>
          )}

          {errores.general && (
            <p className="text-xs font-medium text-peligro">
              {errores.general}
            </p>
          )}

          {/* Acciones de cancelar o guardar */}
          <div className="flex justify-end gap-2 border-t border-grafito/10 pt-4">
            <button
              type="button"
              onClick={onCerrar}
              disabled={enviando}
              className="rounded-lg border border-grafito/20 bg-neutroClaro px-4 py-2 text-sm font-medium text-grafito transition hover:bg-grafito/5"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="rounded-lg bg-azulAcero px-4 py-2 text-sm font-semibold text-neutroClaro transition hover:opacity-95 disabled:opacity-50"
            >
              {enviando
                ? "Guardando..."
                : confirmado
                  ? "Confirmar y guardar"
                  : "Revisar resultado"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ModalCargarResultado(props: ModalCargarResultadoProps) {
  if (!props.enfrentamiento) {
    return null;
  }

  return (
    <ContenidoModalResultado
      key={`${props.enfrentamiento.id}-${props.modo}`}
      enfrentamiento={props.enfrentamiento}
      modo={props.modo}
      sistemaPuntuacion={props.sistemaPuntuacion}
      enviando={props.enviando ?? false}
      onCerrar={props.onCerrar}
      onGuardar={props.onGuardar}
    />
  );
}
