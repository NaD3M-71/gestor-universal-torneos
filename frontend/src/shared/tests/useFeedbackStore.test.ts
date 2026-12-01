import { afterEach, describe, expect, it, vi } from "vitest";
import { feedback, useFeedbackStore } from "../stores/useFeedbackStore";

describe("useFeedbackStore", () => {
  afterEach(() => {
    useFeedbackStore.getState().clearToasts();
    useFeedbackStore.getState().closeAlert();
    useFeedbackStore.getState().resolveConfirm(false);
    vi.useRealTimers();
  });

  it("agrega un toast y lo elimina automáticamente al vencer durationMs", () => {
    vi.useFakeTimers();

    const id = feedback.success("Torneo creado correctamente", "Éxito");
    expect(useFeedbackStore.getState().toasts).toHaveLength(1);
    expect(useFeedbackStore.getState().toasts[0]?.id).toBe(id);

    vi.advanceTimersByTime(4000);
    expect(useFeedbackStore.getState().toasts).toHaveLength(0);
  });

  it("resuelve confirm en true cuando se confirma y en false cuando se cancela", async () => {
    const promesaConfirmada = feedback.confirm({
      title: "Cerrar fase",
      message: "¿Confirmás el cierre?",
      variant: "danger",
    });

    expect(useFeedbackStore.getState().confirmDialog?.title).toBe(
      "Cerrar fase",
    );
    useFeedbackStore.getState().resolveConfirm(true);
    await expect(promesaConfirmada).resolves.toBe(true);
    expect(useFeedbackStore.getState().confirmDialog).toBeNull();

    const promesaCancelada = feedback.confirm({
      title: "Eliminar torneo",
      message: "¿Seguro?",
    });
    useFeedbackStore.getState().resolveConfirm(false);
    await expect(promesaCancelada).resolves.toBe(false);
  });

  it("resuelve alert cuando el usuario lo cierra", async () => {
    const promesaAlert = feedback.alert({
      title: "Empate detectado",
      message: "Debés definir la ventaja de desempate antes de cerrar la fase.",
    });

    expect(useFeedbackStore.getState().alertDialog?.title).toBe(
      "Empate detectado",
    );
    useFeedbackStore.getState().closeAlert();
    await expect(promesaAlert).resolves.toBeUndefined();
    expect(useFeedbackStore.getState().alertDialog).toBeNull();
  });
});
