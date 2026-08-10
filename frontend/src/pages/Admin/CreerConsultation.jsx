import { useState } from "react";
import { FaUserPlus } from "react-icons/fa";
import api from "../../lib/api";
import ComboboxAgent from "../../components/ComboboxAgent";

export default function CreerConsultation() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [agent, setAgent] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await api.post("/admin/users/create-consultation", { ...form, personnel_id: agent?.id ?? null });
      setMessage({ type: "success", text: "Compte Consultation créé avec succès." });
      setForm({ name: "", email: "", password: "" });
      setAgent(null);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Erreur." });
    } finally { setLoading(false); }
  };

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-xl font-bold text-green-900 mb-6 flex items-center gap-2">
        <FaUserPlus /> Créer un compte Consultation
      </h1>

      {message && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700">Nom complet</label>
          <input required className="mt-1 w-full border rounded-lg px-3 py-2 outline-none"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Email</label>
          <input type="email" required className="mt-1 w-full border rounded-lg px-3 py-2 outline-none"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Mot de passe temporaire</label>
          <input type="password" required minLength={8} className="mt-1 w-full border rounded-lg px-3 py-2 outline-none"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Lier à une fiche agent (optionnel)</label>
          <ComboboxAgent value={agent} onSelect={setAgent} />
        </div>
        <button type="submit" disabled={loading}
          className="w-full bg-green-700 hover:bg-green-800 text-white py-2 rounded-lg font-semibold disabled:opacity-50">
          {loading ? "Création..." : "Créer le compte Consultation"}
        </button>
      </form>
    </div>
  );
}