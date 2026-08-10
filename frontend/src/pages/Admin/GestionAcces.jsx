import { useEffect, useState } from "react";
import { FaUserCog, FaSave } from "react-icons/fa";
import api from "../../lib/api";

const ROLES = [
  { key: "directeur", label: "Directeur" },
  { key: "chef_rh", label: "Chef RH" },
  { key: "responsable_RH", label: "Responsable RH" },
  { key: "consultation", label: "Consultation" },
];

const MODULES = [
  { key: "personnel", label: "Personnel" },
  { key: "affectation", label: "Affectation" },
  { key: "mutation", label: "Mutation" },
  { key: "integration", label: "Intégration" },
  { key: "titularisation", label: "Titularisation" },
  { key: "avancement", label: "Avancement" },
  { key: "conges", label: "Congés" },
  { key: "ordre_national", label: "Ordre National" },
  { key: "pension", label: "Pension" },
  { key: "rapports", label: "Rapports" },
];

const ACTIONS = [
  { key: "voir", label: "Voir" },
  { key: "creer", label: "Créer" },
  { key: "modifier", label: "Modifier" },
  { key: "supprimer", label: "Supprimer" },
  { key: "valider", label: "Valider" },
];

export default function GestionAcces() {
  const [role, setRole] = useState("directeur");
  const [matrix, setMatrix] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    setLoading(true);
    setMessage(null);
    api.get(`/admin/permissions/${role}`)
      .then((res) => setMatrix(res.data || {}))
      .catch(() => setMatrix({}))
      .finally(() => setLoading(false));
  }, [role]);

  const toggle = (moduleKey, actionKey) => {
    setMatrix((prev) => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        [actionKey]: !prev[moduleKey]?.[actionKey],
      },
    }));
  };

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await api.post(`/admin/permissions/${role}`, { matrix });
      setMessage({ type: "success", text: "Droits mis à jour." });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Erreur." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold text-green-900 mb-1 flex items-center gap-2">
        <FaUserCog /> Validation d'accès aux actions
      </h1>
      <p className="text-gray-500 mb-6 text-sm">
        Définis ce que chaque rôle a le droit de faire, module par module.
      </p>

      <div className="flex gap-2 mb-4 flex-wrap">
        {ROLES.map((r) => (
          <button
            key={r.key}
            onClick={() => setRole(r.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
              ${role === r.key ? "bg-green-700 text-white" : "bg-white text-gray-600 border"}`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {message.text}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Chargement...</p>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left px-4 py-2 font-semibold text-gray-700">Module</th>
                {ACTIONS.map((a) => (
                  <th key={a.key} className="px-4 py-2 font-semibold text-gray-700">{a.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MODULES.map((m) => (
                <tr key={m.key} className="border-b last:border-0">
                  <td className="px-4 py-2 text-gray-700">{m.label}</td>
                  {ACTIONS.map((a) => (
                    <td key={a.key} className="px-4 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={!!matrix[m.key]?.[a.key]}
                        onChange={() => toggle(m.key, a.key)}
                        className="w-4 h-4 accent-green-700 cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button onClick={save} disabled={saving}
        className="mt-4 flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-50">
        <FaSave /> {saving ? "Enregistrement..." : "Enregistrer"}
      </button>
    </div>
  );
}