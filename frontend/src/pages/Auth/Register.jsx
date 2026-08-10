import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

const ROLES = [
  { value: "directeur", label: "Directeur" },
  { value: "chef_rh", label: "Chef RH" },
  { value: "responsable_RH", label: "Responsable RH" },
];

// Format attendu : Majuscule + lettres + underscore + au moins 2 chiffres (ex interne: Nykanto_22)
const PASSWORD_REGEX = /^[A-Z][a-zA-Z]*_[0-9]{2,}$/;

function getPasswordStrength(password) {
  if (!password) return { level: 0, label: "", color: "" };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/_/.test(password)) score++;

  const isValidFormat = PASSWORD_REGEX.test(password);

  if (!isValidFormat) {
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
    <div className="mt-1.5">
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
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="w-full max-w-md bg-white rounded-xl shadow p-8 text-center">
          <h2 className="text-lg font-bold text-green-900 mb-2">Demande envoyée</h2>
          <p className="text-gray-600 mb-4">
            Votre compte est en attente de validation par le Super Administrateur.
          </p>
          <Link to="/login" className="text-green-700 font-semibold">Retour à la connexion</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="w-full max-w-md bg-white rounded-xl shadow p-8">
        <h1 className="text-xl font-bold text-green-900 mb-6 text-center">Créer un compte</h1>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
          <input type="text" name="fake-username" autoComplete="username" className="hidden" tabIndex={-1} />
          <input type="password" name="fake-password" autoComplete="new-password" className="hidden" tabIndex={-1} />

          <div>
            <label className="text-sm font-medium text-gray-700">Nom complet</label>
            <input
              required
              name="register_name"
              autoComplete="off"
              className="mt-1 w-full border rounded-lg px-3 py-2 outline-none"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              required
              name="register_email"
              autoComplete="off"
              className="mt-1 w-full border rounded-lg px-3 py-2 outline-none"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Mot de passe</label>
            <div className="mt-1 flex items-center border rounded-lg px-3">
              <input
                type={showPassword ? "text" : "password"}
                required
                name="register_password"
                autoComplete="new-password"
                className="w-full py-2 outline-none"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-gray-400 hover:text-gray-600 ml-2 shrink-0"
                tabIndex={-1}
                aria-label={showPassword ? "Cacher le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            <PasswordStrengthBar password={form.password} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Confirmer le mot de passe</label>
            <div className="mt-1 flex items-center border rounded-lg px-3">
              <input
                type={showPasswordConfirm ? "text" : "password"}
                required
                name="register_password_confirmation"
                autoComplete="new-password"
                className="w-full py-2 outline-none"
                value={form.password_confirmation}
                onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPasswordConfirm((prev) => !prev)}
                className="text-gray-400 hover:text-gray-600 ml-2 shrink-0"
                tabIndex={-1}
                aria-label={showPasswordConfirm ? "Cacher le mot de passe" : "Afficher le mot de passe"}
              >
                {showPasswordConfirm ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Rôle souhaité</label>
            <select required className="mt-1 w-full border rounded-lg px-3 py-2 outline-none bg-white"
              value={form.role_demande} onChange={(e) => setForm({ ...form, role_demande: e.target.value })}>
              <option value="">-- Sélectionner --</option>
              {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
            <p className="text-xs text-gray-400 mt-1">
              Les comptes Admin et Consultation sont créés directement par l'administration.
            </p>
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-green-700 hover:bg-green-800 text-white py-2 rounded-lg font-semibold disabled:opacity-50">
            {loading ? "Envoi..." : "S'inscrire"}
          </button>
        </form>

        <p className="text-sm text-center mt-4 text-gray-600">
          Déjà un compte ? <Link to="/login" className="text-green-700 font-semibold">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}