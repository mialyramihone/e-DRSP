import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  AuthLayout,
  Field,
  PasswordToggle,
  ErrorBox,
} from "../../components/auth/AuthLayout";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      const status = err.response?.status;
      if (status === 403) {
        setError(err.response?.data?.message || "Compte en attente de validation par un administrateur.");
      } else {
        setError(err.response?.data?.message || "Email ou mot de passe incorrect.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Connexion"
      subtitle="Connectez-vous à votre espace e-DRSP."
      footer={
        <>
          Pas encore de compte ?{" "}
          <Link to="/register" className="font-semibold text-brand hover:underline">
            S'inscrire
          </Link>
        </>
      }
    >
      {error && <ErrorBox>{error}</ErrorBox>}

      <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
        <input type="text" name="fake-username" autoComplete="username" className="hidden" tabIndex={-1} />
        <input type="password" name="fake-password" autoComplete="new-password" className="hidden" tabIndex={-1} />

        <Field
          id="login_email"
          name="login_email"
          type="email"
          label="Adresse email"
          autoComplete="off"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Field
          id="login_password"
          name="login_password"
          type={showPassword ? "text" : "password"}
          label="Mot de passe"
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          right={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword((p) => !p)} />}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 btn-primary rounded-md text-sm font-semibold disabled:opacity-50"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
    </AuthLayout>
  );
}