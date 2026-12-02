import { useEffect, useState } from "react";
import { FaUsers, FaSearch, FaTrash, FaShieldAlt, FaCheckCircle, FaTimes } from "react-icons/fa";
import api from "../../lib/api";
import { ROLES, labelRole } from "./roles";
import Skeleton from "../../components/Skeleton";

export default function ListeComptes({ onGererAcces }) {
  const [comptes, setComptes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchComptes();
  }, []);

  async function fetchComptes() {
    setLoading(true);
    try {
      const res = await api.get("/admin/users");
      setComptes(res.data || []);
    } catch (e) {
      console.error("Erreur de chargement des comptes", e);
    } finally {
      setLoading(false);
    }
  }

  async function changerRole(id, role) {
    setSavingId(id);
    setMessage(null);
    const avant = comptes;
    setComptes((prev) => prev.map((c) => (c.id === id ? { ...c, role } : c)));
    try {
      await api.patch(`/admin/users/${id}`, { role });
      setMessage({ type: "success", text: "Rôle mis à jour." });
    } catch (err) {
      setComptes(avant);
      setMessage({ type: "error", text: err.response?.data?.message || "Erreur." });
    } finally {
      setSavingId(null);
    }
  }

  async function supprimer(id) {
    if (!window.confirm("Supprimer définitivement ce compte ?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setComptes((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Erreur." });
    }
  }

  const filtres = comptes.filter((c) =>
    `${c.name ?? ""} ${c.email ?? ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        <div className="mb-8 pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <FaUsers className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                Comptes créés
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Tous les comptes créés apparaissent ici. Changez le rôle directement ou ajustez les permissions du rôle.
              </p>
            </div>
          </div>
        </div>

        {message && (
          <div
            className={`mb-5 flex items-center gap-2 px-3 py-2 rounded-md border text-xs font-medium ${
              message.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20"
                : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20"
            }`}
          >
            {message.type === "success" ? <FaCheckCircle className="w-3.5 h-3.5" /> : <FaTimes className="w-3.5 h-3.5" />}
            {message.text}
          </div>
        )}

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-3 flex items-center gap-2 mb-5">
          <FaSearch className="text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
          <input
            className="w-full bg-transparent outline-none text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            placeholder="Rechercher un compte (nom, email)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Nom
                  </th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Email
                  </th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Rôle
                  </th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-0">
                      <Skeleton variant="table" rows={6} cols={4} />
                    </td>
                  </tr>
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucun compte trouvé
                    </td>
                  </tr>
                ) : (
                  filtres.map((c) => (
                    <tr key={c.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{c.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{c.email}</td>
                      <td className="px-4 py-3">
                        <select
                          className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all disabled:opacity-50"
                          value={c.role}
                          disabled={savingId === c.id}
                          onChange={(e) => changerRole(c.id, e.target.value)}
                        >
                          {ROLES.map((r) => (
                            <option key={r.key} value={r.key}>{r.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => onGererAcces?.(c.role)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                            title={`Voir les accès du rôle ${labelRole(c.role)}`}
                          >
                            <FaShieldAlt className="w-3 h-3" />
                            Accès du rôle
                          </button>
                          <button
                            onClick={() => supprimer(c.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                            title="Supprimer le compte"
                          >
                            <FaTrash className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}