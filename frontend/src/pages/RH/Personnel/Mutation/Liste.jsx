import { useState } from "react";
import { FaEdit, FaEye, FaTrashAlt, FaInbox } from "react-icons/fa";

import api from "../../../../lib/api";
import Skeleton from "../../../../components/Skeleton";
import { API_MOUVEMENTS, STATUTS, STATUT_STYLES, formatDate } from "./constants";
import Modifier from "./Modifier";
import Details from "./Details";

export default function Liste({ mouvements, loading, refresh }) {
  const [editingId, setEditingId] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const supprimer = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      await api.delete(`${API_MOUVEMENTS}/${deleting.id}`);
      setDeleting(null);
      await refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
        {loading ? (
          <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
        ) : (
          <span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{mouvements.length}</span> mutation(s) trouvée(s)
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
            <tr>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Agent</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ancien poste</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Nouveau poste</th>
              <th className="text-center px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Géo.</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Décision</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Statut</th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <Skeleton variant="table-rows" rows={8} cols={7} />
            ) : mouvements.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                  <FaInbox className="mx-auto mb-2 w-6 h-6 text-gray-300 dark:text-gray-600" />
                  Aucune mutation trouvée
                </td>
              </tr>
            ) : (
              mouvements.map((m) => {
                const statutInfo = STATUTS.find((s) => s.value === m.statut);
                const enRetard = m.statut === "notifiee"
                  && m.date_limite_prise_fonction
                  && new Date(m.date_limite_prise_fonction) < new Date();

                return (
                  <tr key={m.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {m.agent?.nom} {m.agent?.prenom}
                      </p>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500">{m.matricule_snapshot || "—"}</p>
                    </td>

                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                      {m.ancien_service ?? "—"}
                      {m.ancien_region && <span className="text-gray-400 dark:text-gray-500"> — {m.ancien_region}</span>}
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        {m.nouveau_service ?? "—"}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-center text-gray-600 dark:text-gray-400">
                      {m.is_geographique ? "Oui" : "Non"}
                    </td>

                    <td className="px-4 py-3">
                      <div className="text-gray-700 dark:text-gray-300">{m.numero_decision ?? "-"}</div>
                      <small className="text-gray-400 dark:text-gray-500 text-[10px]">{formatDate(m.date_decision)}</small>
                    </td>

                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${STATUT_STYLES[m.statut] || "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"}`}>
                        {statutInfo?.label ?? m.statut}
                      </span>
                      {enRetard && (
                        <p className="text-[9px] text-red-600 dark:text-red-400 mt-1">Délai dépassé (art. 12)</p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => setEditingId(m.id)}
                          className="p-1.5 rounded text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
                          title="Modifier"
                        >
                          <FaEdit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setViewingId(m.id)}
                          className="p-1.5 rounded text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors"
                          title="Voir le détail"
                        >
                          <FaEye className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setDeleting(m)}
                          className="p-1.5 rounded text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                          title="Supprimer"
                        >
                          <FaTrashAlt className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {editingId && (
        <Modifier id={editingId} close={() => setEditingId(null)} refresh={refresh} />
      )}

      {viewingId && (
        <Details id={viewingId} close={() => setViewingId(null)} />
      )}

      {deleting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md text-center border border-gray-200 dark:border-gray-800">
            <FaTrashAlt className="mx-auto text-red-500 dark:text-red-400 w-8 h-8 mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">Supprimer cette mutation ?</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {deleting.agent?.nom} {deleting.agent?.prenom}
            </p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setDeleting(null)}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={supprimer}
                disabled={busyId === deleting.id}
                className="flex-1 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {busyId === deleting.id ? "Suppression..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}