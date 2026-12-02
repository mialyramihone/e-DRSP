import { useState } from "react";
import {
  FaEdit,
  FaEye,
  FaTrashAlt,
  FaInbox,
} from "react-icons/fa";
import api from "../../../lib/api";
import Skeleton from "../../../components/Skeleton";
import {
  API_MOUVEMENTS,
  STATUTS,
  STATUT_STYLES,
  formatDate,
} from "./constants";
import Modifier from "./Modifier";
import Details from "./Details";

export default function Liste({ mouvements, loading, refresh, mode }) {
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

  const changerStatut = async (m, payload) => {
    setBusyId(m.id);
    try {
      await api.put(`${API_MOUVEMENTS}/${m.id}`, payload);
      await refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between text-xs">
        {loading ? (
          <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
        ) : (
          <span className="text-gray-500 dark:text-gray-400">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{mouvements.length}</span>{" "}
            {mode === "mutation" ? "mutation(s)" : "affectation(s)"}
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
            <tr>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Agent
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Ancien poste
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Nouveau poste
              </th>
              <th className="text-center px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Géo.
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Décision
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Statut
              </th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <Skeleton variant="table-rows" rows={8} cols={7} />
            ) : mouvements.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-sm text-gray-400 dark:text-gray-500"
                >
                  <FaInbox className="mx-auto mb-2 w-6 h-6 text-gray-300 dark:text-gray-600" />
                  Aucune {mode === "mutation" ? "mutation" : "affectation"} trouvée
                </td>
              </tr>
            ) : (
              mouvements.map((m) => {
                const statutInfo = STATUTS.find((s) => s.value === m.statut);
                const enRetard =
                  m.statut === "notifiee" &&
                  m.date_limite_prise_fonction &&
                  new Date(m.date_limite_prise_fonction) < new Date();

                return (
                  <tr
                    key={m.id}
                    className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {m.agent?.nom} {m.agent?.prenom}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 font-mono">
                        {m.matricule_snapshot || "—"}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400 text-xs">
                      {m.ancien_service || "Première affectation"}
                      {m.ancien_region && (
                        <span className="text-gray-400 dark:text-gray-500">
                          {" "}
                          — {m.ancien_region}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex items-center bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide">
                        {m.nouveau_service || "—"}
                      </span>
                      {m.nouveau_region && (
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                          {m.nouveau_region}
                          {m.nouveau_fonction && ` · ${m.nouveau_fonction}`}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3 text-center text-xs">
                      {m.is_geographique ? (
                        <span className="text-amber-700 dark:text-amber-400 font-medium">
                          Oui
                        </span>
                      ) : (
                        <span className="text-gray-400 dark:text-gray-500">Non</span>
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-400">
                      <div className="font-mono">{m.numero_decision || "-"}</div>
                      <div className="text-[10px] text-gray-400 dark:text-gray-500">
                        {formatDate(m.date_decision)}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${
                          STATUT_STYLES[m.statut] ||
                          "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                        }`}
                      >
                        {statutInfo?.label ?? m.statut}
                      </span>
                      {enRetard && (
                        <p className="text-[10px] text-red-600 dark:text-red-400 mt-1">
                          Délai dépassé (art. 12)
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end items-center gap-1 flex-wrap">
                        {m.statut === "proposee" && (
                          <button
                            disabled={busyId === m.id}
                            onClick={() => changerStatut(m, { statut: "validee" })}
                            className="text-[10px] font-medium bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 px-2 py-1 rounded hover:bg-blue-100 dark:hover:bg-blue-500/20 disabled:opacity-50 transition-colors"
                          >
                            Valider
                          </button>
                        )}

                        {m.statut === "validee" && (
                          <button
                            disabled={busyId === m.id}
                            onClick={() =>
                              changerStatut(m, {
                                statut: "notifiee",
                                date_notification: new Date().toISOString().slice(0, 10),
                              })
                            }
                            className="text-[10px] font-medium bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 px-2 py-1 rounded hover:bg-amber-100 dark:hover:bg-amber-500/20 disabled:opacity-50 transition-colors"
                          >
                            Notifier
                          </button>
                        )}

                        {m.statut === "notifiee" && (
                          <button
                            disabled={busyId === m.id}
                            onClick={() =>
                              changerStatut(m, {
                                statut: "rejoint",
                                date_prise_fonction_effective: new Date()
                                  .toISOString()
                                  .slice(0, 10),
                              })
                            }
                            className="text-[10px] font-medium bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-1 rounded hover:bg-emerald-100 dark:hover:bg-emerald-500/20 disabled:opacity-50 transition-colors"
                          >
                            Prise de fonction
                          </button>
                        )}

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
                          title="Voir"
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
        <Modifier
          id={editingId}
          close={() => setEditingId(null)}
          refresh={refresh}
        />
      )}

      {viewingId && <Details id={viewingId} close={() => setViewingId(null)} />}

      {deleting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md text-center border border-gray-200 dark:border-gray-800">
            <FaTrashAlt className="mx-auto text-red-500 dark:text-red-400 w-8 h-8 mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              Supprimer cette {mode === "mutation" ? "mutation" : "affectation"} ?
            </h3>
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