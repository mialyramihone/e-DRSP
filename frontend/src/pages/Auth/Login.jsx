import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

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
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="w-full max-w-md bg-white rounded-xl shadow p-8">
        <div className="flex flex-col items-center mb-6">
          <img src="/LOGO DRSP 1.svg" className="w-14 h-14 mb-2" alt="Logo DRSP" />
          <h1 className="text-xl font-bold text-green-900">e-DRSP Haute Matsiatra</h1>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
          {/* Champs leurres pour tromper l'autofill de Chrome/Edge qui ignore autoComplete="off" */}
          <input type="text" name="fake-username" autoComplete="username" className="hidden" tabIndex={-1} />
          <input type="password" name="fake-password" autoComplete="new-password" className="hidden" tabIndex={-1} />

          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <div className="mt-1 flex items-center border rounded-lg px-3 py-2">
              <FaEnvelope className="text-gray-400 mr-2 shrink-0" />
              <input
                type="email"
                name="login_email"
                required
                autoComplete="off"
                className="w-full outline-none"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Mot de passe</label>
            <div className="mt-1 flex items-center border rounded-lg px-3 py-2">
              <FaLock className="text-gray-400 mr-2 shrink-0" />
              <input
                type={showPassword ? "text" : "password"}
                name="login_password"
                required
                autoComplete="new-password"
                className="w-full outline-none"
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
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-green-700 hover:bg-green-800 text-white py-2 rounded-lg font-semibold disabled:opacity-50">
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="text-sm text-center mt-4 text-gray-600">
          Pas de compte ? <Link to="/register" className="text-green-700 font-semibold">S'inscrire</Link>
        </p>
      </div>
    </div>
  );
}