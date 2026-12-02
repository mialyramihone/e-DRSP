import { useEffect, useState } from "react";
import { FaUserCog, FaSave, FaUsers, FaCheckCircle, FaTimes, FaShieldAlt } from "react-icons/fa";
import api from "../../lib/api";
import { ROLES, MODULES, ACTIONS } from "./roles";
import Skeleton from "../../components/Skeleton";

export default function GestionAcces({ roleInitial }) {
  const [role, setRole] = useState(roleInitial || ROLES[0].key);
  const [matrix, setMatrix] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [nbComptes, setNbComptes] = useState(null);

  useEffect(() => {
    if (roleInitial) setRole(roleInitial);
  }, [roleInitial]);

  useEffect(() => {
    setLoading(true);
    setMessage(null);
    api.get(`/admin/permissions/${role}`)
      .then((res) => setMatrix(res.data || {}))
      .catch(() => setMatrix({}))
      .finally(() => setLoading(false));

    api.get(`/admin/users`, { params: { role } })
      .then((res) => setNbComptes((res.data || []).length))
      .catch(() => setNbComptes(null));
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        <div className="mb-8 pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <FaUserCog className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                Validation d'accès aux actions
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Définissez ce que chaque rôle a le droit de faire, module par module.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-1.5 mb-5 flex flex-wrap gap-1">
          {ROLES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRole(r.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                role === r.key
                  ? "bg-emerald-600 text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {nbComptes !== null && (
          <div className="flex items-start gap-2 mb-5 px-3 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
            <FaUsers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 leading-tight">
              <span className="font-semibold">{nbComptes}</span> compte(s) actuellement avec le rôle{" "}
              <span className="font-semibold">{ROLES.find((r) => r.key === role)?.label}</span> — toute
              modification ci-dessous s'applique immédiatement à ces comptes.
            </p>
          </div>
        )}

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

        {loading ? (
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
            <Skeleton variant="table" rows={MODULES.length} cols={ACTIONS.length + 1} />
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Module
                    </th>
                    {ACTIONS.map((a) => (
                      <th
                        key={a.key}
                        className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
                      >
                        {a.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MODULES.map((m) => (
                    <tr key={m.key} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 font-medium">
                        {m.label}
                      </td>
                      {ACTIONS.map((a) => (
                        <td key={a.key} className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={!!matrix[m.key]?.[a.key]}
                            onChange={() => toggle(m.key, a.key)}
                            className="w-4 h-4 accent-emerald-600 cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center gap-3">
          <button
            onClick={save}
            disabled={saving || loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <svg className="animate-spin h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Enregistrement...
              </>
            ) : (
              <>
                <FaSave className="w-3.5 h-3.5" />
                Enregistrer
              </>
            )}
          </button>
          <div className="flex items-center gap-1.5 text-[11px] text-gray-400 dark:text-gray-500">
            <FaShieldAlt className="w-3 h-3" />
            Les droits s'appliquent immédiatement
          </div>
        </div>
      </div>
    </div>
  );
}