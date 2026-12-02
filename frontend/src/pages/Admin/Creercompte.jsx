import { useState } from "react";
import { FaUserShield, FaCheckCircle, FaTimes, FaUser, FaEnvelope, FaKey, FaUserTag } from "react-icons/fa";
import api from "../../lib/api";
import { ROLES } from "./roles";

const emptyForm = { name: "", email: "", password: "", role: ROLES[0].key };

const inputBase =
  "w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none";

export default function CreerCompte() {
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await api.post("/admin/users", form);
      setMessage({ type: "success", text: "Compte créé avec succès." });
      setForm(emptyForm);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Erreur." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8 pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <FaUserShield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                Créer un compte
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Créez un compte utilisateur et attribuez-lui un rôle
              </p>
            </div>
          </div>
        </div>

        {message && (
          <div className={`mb-6 flex items-center gap-2 px-3 py-2 rounded-md border text-xs font-medium ${
            message.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20"
              : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20"
          }`}>
            {message.type === "success" ? <FaCheckCircle className="w-3.5 h-3.5" /> : <FaTimes className="w-3.5 h-3.5" />}
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-6 space-y-5">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Nom complet</label>
            <div className="relative">
              <input required className={inputBase} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex : Jean Rakoto" />
              <FaUser className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
            <div className="relative">
              <input type="email" required className={inputBase} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="utilisateur@exemple.com" />
              <FaEnvelope className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Rôle</label>
            <div className="relative">
              <select required className={`${inputBase} appearance-none`} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {ROLES.map((r) => (
                  <option key={r.key} value={r.key}>{r.label}</option>
                ))}
              </select>
              <FaUserTag className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5 pointer-events-none" />
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1.5">
              Détermine les accès du compte — modifiables ensuite dans « Validation d'accès aux actions ».
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Mot de passe temporaire</label>
            <div className="relative">
              <input type="password" required minLength={8} className={inputBase} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min. 8 caractères" />
              <FaKey className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50">
            {loading ? "Création..." : "Créer le compte"}
          </button>
        </form>
      </div>
    </div>
  );
}