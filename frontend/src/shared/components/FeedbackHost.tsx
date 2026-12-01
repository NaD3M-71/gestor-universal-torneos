import { useEffect } from "react";
import {
  useFeedbackStore,
  type ToastVariant,
} from "../stores/useFeedbackStore";

const TOAST_STYLES: Record<ToastVariant, string> = {
  success: "border-emerald-500/40 bg-emerald-950/95 text-emerald-100",
  error: "border-rose-500/40 bg-rose-950/95 text-rose-100",
  warning: "border-amber-500/40 bg-amber-950/95 text-amber-100",
  info: "border-sky-500/40 bg-sky-950/95 text-sky-100",
};

const TOAST_BADGES: Record<ToastVariant, string> = {
  success: "Listo",
  error: "Error",
  warning: "Atención",
  info: "Info",
};

/**
 * Componente raíz encargado de renderizar:
 * - La cola de toasts activos
 * - El modal de alerta (`feedback.alert`)
 * - El modal de confirmación (`feedback.confirm`)
 *
 * Se monta una sola vez en la raíz de la aplicación
 */
export function FeedbackHost() {
  const toasts = useFeedbackStore((state) => state.toasts);
  const dismissToast = useFeedbackStore((state) => state.dismissToast);
  const alertDialog = useFeedbackStore((state) => state.alertDialog);
  const closeAlert = useFeedbackStore((state) => state.closeAlert);
  const confirmDialog = useFeedbackStore((state) => state.confirmDialog);
  const resolveConfirm = useFeedbackStore((state) => state.resolveConfirm);

  // Permite cerrar/cancelar los modales abiertos presionando la tecla Escape
  useEffect(() => {
    if (!alertDialog && !confirmDialog) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (confirmDialog) {
        resolveConfirm(false);
      } else if (alertDialog) {
        closeAlert();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [alertDialog, confirmDialog, closeAlert, resolveConfirm]);

  return (
    <>
      {/* 1. Pila de Toasts */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 shadow-lg backdrop-blur-sm ${TOAST_STYLES[toast.variant]}`}
            >
              <div className="text-sm">
                <p className="font-semibold">
                  {toast.title ?? TOAST_BADGES[toast.variant]}
                </p>
                <p className="mt-0.5 opacity-90">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Cerrar notificación"
                className="rounded p-1 text-xs opacity-75 transition hover:opacity-100"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 2. Modal de Alerta */}
      {alertDialog && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="feedback-alert-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
            <h2
              id="feedback-alert-title"
              className={`text-lg font-semibold ${
                alertDialog.variant === "danger"
                  ? "text-rose-400"
                  : "text-slate-100"
              }`}
            >
              {alertDialog.title}
            </h2>
            <p className="mt-2 text-sm text-slate-300">{alertDialog.message}</p>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={closeAlert}
                className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition ${
                  alertDialog.variant === "danger"
                    ? "bg-rose-600 hover:bg-rose-500"
                    : "bg-indigo-600 hover:bg-indigo-500"
                }`}
              >
                {alertDialog.confirmLabel ?? "Entendido"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Modal de Confirmación */}
      {confirmDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
            <h2
              id="feedback-confirm-title"
              className="text-lg font-semibold text-slate-100"
            >
              {confirmDialog.title}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {confirmDialog.message}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => resolveConfirm(false)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
              >
                {confirmDialog.cancelLabel ?? "Cancelar"}
              </button>
              <button
                type="button"
                onClick={() => resolveConfirm(true)}
                className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition ${
                  confirmDialog.variant === "danger"
                    ? "bg-rose-600 hover:bg-rose-500"
                    : "bg-indigo-600 hover:bg-indigo-500"
                }`}
              >
                {confirmDialog.confirmLabel ?? "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
