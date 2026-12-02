import { create } from "zustand";

export type ToastVariant = "success" | "error" | "warning" | "info";
export type DialogVariant = "default" | "danger";

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title?: string;
  message: string;
  durationMs: number;
}

export interface AlertOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: DialogVariant;
}

export interface AlertDialogState extends AlertOptions {
  resolve: () => void;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: DialogVariant;
}

export interface ConfirmDialogState extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

interface FeedbackState {
  toasts: ToastItem[];
  alertDialog: AlertDialogState | null;
  confirmDialog: ConfirmDialogState | null;

  /** Agrega un toast y devuelve su id por si se quiere cerrarlo manualmente. */
  notify: (options: {
    message: string;
    variant?: ToastVariant;
    title?: string;
    durationMs?: number;
  }) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;

  /** Abre un modal de alerta y resuelve cuando el usuario lo acepta/cierra. */
  alert: (options: AlertOptions) => Promise<void>;
  closeAlert: () => void;

  /** Abre un modal de confirmación y devuelve `true` si acepta o `false` si cancela. */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  resolveConfirm: (confirmed: boolean) => void;
}

/**
 * Generador simple de ids únicos para toasts.
 */
function createToastId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Almacena temporizadores de auto-cierre por id de toast para poder limpiarlos
 * si el usuario cierra el toast antes o si se limpia la cola.
 */
const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const useFeedbackStore = create<FeedbackState>((set, get) => ({
  toasts: [],
  alertDialog: null,
  confirmDialog: null,

  notify: ({ message, variant = "info", title, durationMs = 4000 }) => {
    const id = createToastId();
    const newToast: ToastItem = {
      id,
      variant,
      title,
      message,
      durationMs,
    };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    // Programamos el cierre automático si durationMs > 0
    if (durationMs > 0) {
      const timer = setTimeout(() => {
        get().dismissToast(id);
      }, durationMs);
      toastTimers.set(id, timer);
    }

    return id;
  },

  dismissToast: (id) => {
    const timer = toastTimers.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimers.delete(id);
    }

    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  clearToasts: () => {
    toastTimers.forEach((timer) => clearTimeout(timer));
    toastTimers.clear();
    set({ toasts: [] });
  },

  alert: (options) =>
    new Promise<void>((resolve) => {
      // Si ya había un alert abierto, lo cerramos limpiamente antes de abrir el nuevo
      const current = get().alertDialog;
      if (current) {
        current.resolve();
      }

      set({
        alertDialog: {
          ...options,
          resolve: () => {
            set({ alertDialog: null });
            resolve();
          },
        },
      });
    }),

  closeAlert: () => {
    const current = get().alertDialog;
    if (current) {
      current.resolve();
    }
  },

  confirm: (options) =>
    new Promise<boolean>((resolve) => {
      // Si había una confirmación pendiente, la resolvemos en `false` para no dejar promesas colgadas
      const current = get().confirmDialog;
      if (current) {
        current.resolve(false);
      }

      set({
        confirmDialog: {
          ...options,
          resolve: (confirmed: boolean) => {
            set({ confirmDialog: null });
            resolve(confirmed);
          },
        },
      });
    }),

  resolveConfirm: (confirmed) => {
    const current = get().confirmDialog;
    if (current) {
      current.resolve(confirmed);
    }
  },
}));

/**
 * Atajos convenientes para llamar desde hooks, mutaciones o fuera de React
 * (por ejemplo desde `setForbiddenHandler` en `axiosClient.ts`) sin tener que
 * escribir `useFeedbackStore.getState().notify(...)` cada vez.
 */
export const feedback = {
  toast: (
    message: string,
    variant: ToastVariant = "info",
    title?: string,
    durationMs?: number,
  ) =>
    useFeedbackStore.getState().notify({ message, variant, title, durationMs }),
  success: (message: string, title?: string) =>
    useFeedbackStore.getState().notify({ message, variant: "success", title }),
  error: (message: string, title?: string) =>
    useFeedbackStore.getState().notify({ message, variant: "error", title }),
  warning: (message: string, title?: string) =>
    useFeedbackStore.getState().notify({ message, variant: "warning", title }),
  info: (message: string, title?: string) =>
    useFeedbackStore.getState().notify({ message, variant: "info", title }),
  alert: (options: AlertOptions) => useFeedbackStore.getState().alert(options),
  confirm: (options: ConfirmOptions) =>
    useFeedbackStore.getState().confirm(options),
};
