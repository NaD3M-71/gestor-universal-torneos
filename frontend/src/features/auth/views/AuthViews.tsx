import { useNavigate } from "react-router-dom";
import { LoginForm } from "../components/LoginForm";
import { RegisterForm } from "../components/RegisterForm";

export function LoginView() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <LoginForm
        onSuccess={() => navigate("/torneos", { replace: true })}
        onSwitchToRegister={() => navigate("/registro")}
      />
    </div>
  );
}

export function RegisterView() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <RegisterForm
        onSuccess={() => navigate("/torneos", { replace: true })}
        onSwitchToLogin={() => navigate("/login")}
      />
    </div>
  );
}
