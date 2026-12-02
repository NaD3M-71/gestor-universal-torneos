import type { ReactNode } from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  useLoginForm,
  useRegisterForm,
} from "../../../features/auth/hooks/useAuthForms";
import { authService } from "../../../features/auth/services/auth.service";
import { useAuthStore } from "../../../features/auth/stores/useAuthStore";

vi.mock("../../../features/auth/services/auth.service", () => ({
  authService: {
    getCurrentUser: vi.fn().mockResolvedValue(null),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
};

describe("Pruebas para los hooks useLoginForm y useRegisterForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      usuario: null,
      sessionChecked: false,
      error: null,
    });
  });

  it("debe inicializar useLoginForm correctamente y exponer form, formError, isSubmitting y resetErrors", () => {
    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    expect(result.current.form).toBeDefined();
    expect(result.current.form.state.values).toEqual({
      email: "",
      contrasenia: "",
    });
    expect(result.current.formError).toBeNull();
    expect(result.current.isSubmitting).toBe(false);
    expect(typeof result.current.resetErrors).toBe("function");
  });

  it("debe enviar credenciales limpias en login y disparar onSuccess", async () => {
    const usuarioMock = {
      id: 1,
      nombre: "Daniela",
      apellido: "Romero",
      email: "daniela@ejemplo.com",
      rol: "organizador",
    };

    vi.mocked(authService.login).mockResolvedValueOnce(usuarioMock);
    const onSuccess = vi.fn();

    const { result } = renderHook(() => useLoginForm({ onSuccess }), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.form.setFieldValue("email", "  daniela@ejemplo.com  ");
      result.current.form.setFieldValue("contrasenia", "ClaveSegura123");
    });

    await act(async () => {
      await result.current.form.handleSubmit();
    });

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: "daniela@ejemplo.com",
        contrasenia: "ClaveSegura123",
      });
      expect(onSuccess).toHaveBeenCalledTimes(1);
      expect(result.current.formError).toBeNull();
    });
  });

  it("debe mostrar formError cuando login falla con un error general", async () => {
    vi.mocked(authService.login).mockRejectedValueOnce({
      message: "Credenciales inválidas.",
      status: 401,
    });

    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.form.setFieldValue("email", "correo@ejemplo.com");
      result.current.form.setFieldValue("contrasenia", "mala");
    });

    await act(async () => {
      await result.current.form.handleSubmit();
    });

    await waitFor(() => {
      expect(result.current.formError).toBe("Credenciales inválidas.");
    });

    act(() => {
      result.current.resetErrors();
    });

    expect(result.current.formError).toBeNull();
  });

  it("debe bloquear el envío y mostrar error si las contraseñas no coinciden en registro", async () => {
    const { result } = renderHook(() => useRegisterForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.form.setFieldValue("nombre", "Ana");
      result.current.form.setFieldValue("apellido", "Pérez");
      result.current.form.setFieldValue("email", "ana@ejemplo.com");
      result.current.form.setFieldValue("contrasenia", "12345678");
      result.current.form.setFieldValue("confirmarContrasenia", "87654321");
    });

    await act(async () => {
      await result.current.form.handleSubmit();
    });

    expect(result.current.formError).toBe("Las contraseñas no coinciden.");
    expect(authService.register).not.toHaveBeenCalled();
  });
});
