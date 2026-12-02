import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  AuthLayout,
  Field,
  PasswordToggle,
  ErrorBox,
} from "../../components/auth/AuthLayout";

const ROLES = [
  { value: "directeur", label: "Directeur" },
  { value: "chef_rh", label: "Chef RH" },
  { value: "responsable_RH", label: "Responsable RH" },
];

const PASSWORD_REGEX = /^[A-Z][a-zA-Z]*_[0-9]{2,}$/;

function getPasswordStrength(password) {
  if (!password) return { level: 0, label: "", color: "" };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/_/.test(password)) score++;

  if (!PASSWORD_REGEX.test(password)) {
    return { level: 1, label: "Mot de passe faible", color: "bg-red-500", text: "text-red-600" };
  }
  if (score <= 3) {
    return { level: 2, label: "Mot de passe moyen", color: "bg-yellow-500", text: "text-yellow-600" };
  }
  return { level: 3, label: "Mot de passe fort", color: "bg-green-600", text: "text-green-700" };
}

function PasswordStrengthBar({ password }) {
  const strength = getPasswordStrength(password);
  if (!password) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1 h-1.5">
        {[1, 2, 3].map((bar) => (
          <div
            key={bar}
            className={`flex-1 rounded-full transition-colors ${
              bar <= strength.level ? strength.color : "bg-gray-200"
            }`}
          />
        ))}
      </div>
      <p className={`text-xs mt-1 ${strength.text}`}>{strength.label}</p>
    </div>
  );
}

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", password_confirmation: "", role_demande: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const isPasswordValid = useMemo(() => PASSWORD_REGEX.test(form.password), [form.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isPasswordValid) {
      setError("Le mot de passe est trop faible ou mal formé.");
      return;
    }
    if (form.password !== form.password_confirmation) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      await register(form);
      setSuccess(true);
    } catch (err) {
      const msg = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(" ")
        : err.response?.data?.message || "Erreur lors de l'inscription.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

if (success) {
  return (
    <AuthLayout
      reverse
      title="Demande envoyée"
      subtitle="Votre compte est en attente de validation par le Super Administrateur."
    >
      <Link
        to="/login"
        className="flex items-center justify-center w-full h-11 btn-primary rounded-md text-sm font-semibold"
      >
        Retour à la connexion
      </Link>
    </AuthLayout>
  );
}

return (
  <AuthLayout
    reverse
    title="Créer un compte"
    subtitle="Renseignez vos informations pour demander l'accès."
    footer={
      <>
        Déjà un compte ?{" "}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Se connecter
        </Link>
      </>
    }
  >
    
      {error && <ErrorBox>{error}</ErrorBox>}

      <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
        <input type="text" name="fake-username" autoComplete="username" className="hidden" tabIndex={-1} />
        <input type="password" name="fake-password" autoComplete="new-password" className="hidden" tabIndex={-1} />

        <Field
          id="register_name"
          name="register_name"
          label="Nom complet"
          autoComplete="off"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <Field
          id="register_email"
          name="register_email"
          type="email"
          label="Adresse email"
          autoComplete="off"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <div>
          <Field
            id="register_password"
            name="register_password"
            type={showPassword ? "text" : "password"}
            label="Mot de passe"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            right={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword((p) => !p)} />}
          />
          <PasswordStrengthBar password={form.password} />
        </div>
        <Field
          id="register_password_confirmation"
          name="register_password_confirmation"
          type={showPasswordConfirm ? "text" : "password"}
          label="Confirmer le mot de passe"
          autoComplete="new-password"
          value={form.password_confirmation}
          onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
          right={
            <PasswordToggle
              shown={showPasswordConfirm}
              onToggle={() => setShowPasswordConfirm((p) => !p)}
            />
          }
        />

        <div>
          <label
            htmlFor="register_role"
            className="block text-sm font-medium mb-1.5"
            style={{ color: "var(--text-h)" }}
          >
            Rôle souhaité
          </label>
          <select
            id="register_role"
            required
            className="w-full h-11 rounded-md border border-gray-300 bg-white px-3 text-sm outline-none transition focus:border-(--primary) focus:ring-2 focus:ring-(--primary-surface-strong)"
            style={{ color: "var(--text-h)" }}
            value={form.role_demande}
            onChange={(e) => setForm({ ...form, role_demande: e.target.value })}
          >
            <option value="">Sélectionner</option>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <p className="text-xs text-gray-400 mt-1.5">
            Les comptes Admin et Consultation sont créés directement par l'administration.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 btn-primary rounded-md text-sm font-semibold disabled:opacity-50"
        >
          {loading ? "Envoi..." : "S'inscrire"}
        </button>
      </form>
    </AuthLayout>
  );
}