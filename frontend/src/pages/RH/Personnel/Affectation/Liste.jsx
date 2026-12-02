import { useEffect, useState } from "react";
import {
  FaEdit, FaEye, FaTrashAlt,
  FaInbox, FaExclamationTriangle,
} from "react-icons/fa";

import api from "../../../../lib/api";
import Skeleton from "../../../../components/Skeleton";
import { STATUTS, STATUT_STYLES, formatDate } from "./constants";
import Modifier from "./Modifier";
import Details from "./Details";

export default function Liste({ search = "", filters = {} }) {
  const [affectations, setAffectations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/mouvements-personnel?type=affectation");
      const data = response.data;
      setAffectations(data.data ?? data);
    } catch (error) {
      console.error("Erreur chargement affectations :", error);
      setError(error.response?.data?.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredData = affectations.filter((a) => {
    const text = search.toLowerCase();
    const matchSearch = !text
      || a.agent?.nom?.toLowerCase().includes(text)
      || a.agent?.prenom?.toLowerCase().includes(text)
      || a.matricule_snapshot?.toLowerCase().includes(text)
      || a.nouveau_service?.toLowerCase().includes(text);

    const matchService = !filters.service
      || a.nouveau_service?.toLowerCase().includes(filters.service.toLowerCase());

    const matchStatut = !filters.statut
      || a.statut?.toLowerCase().includes(filters.statut.toLowerCase());

    const matchRegion = !filters.region
      || a.nouveau_region?.toLowerCase().includes(filters.region.toLowerCase());

    return matchSearch && matchService && matchStatut && matchRegion;
  });

  const enRetardNonSignalees = affectations.filter(
    (a) => a.statut === "notifiee" &&
      a.date_limite_prise_fonction &&
      new Date(a.date_limite_prise_fonction) < new Date()
  );

  const changerStatut = async (a, payload) => {
    setBusyId(a.id);
    try {
      await api.put(`/mouvements-personnel/${a.id}`, payload);
      await fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setBusyId(null);
    }
  };

  const supprimer = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      await api.delete(`/mouvements-personnel/${deleting.id}`);
      setAffectations((prev) => prev.filter((a) => a.id !== deleting.id));
      setDeleting(null);
    } catch (e) {
      console.error(e);
    } finally {
      setBusyId(null);
    }
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        <button
          onClick={fetchData}
          className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <>
      {enRetardNonSignalees.length > 0 && (
        <div className="m-4 mb-0 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 rounded-lg p-3 flex items-center gap-2 text-xs">
          <FaExclamationTriangle className="w-3 h-3 shrink-0" />
          {enRetardNonSignalees.length} agent(s) ont dépassé le délai de 15 jours pour rejoindre leur poste (art. 12).
        </div>
      )}

      <div className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
        {loading ? (
          <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
        ) : (
          <span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filteredData.length}</span> affectation(s) trouvée(s)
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
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                  <FaInbox className="mx-auto mb-2 w-6 h-6 text-gray-300 dark:text-gray-600" />
                  Aucune affectation trouvée
                </td>
              </tr>
            ) : (
              filteredData.map((a) => {
                const statutInfo = STATUTS.find((s) => s.value === a.statut);
                const enRetard = a.statut === "notifiee" &&
                  a.date_limite_prise_fonction &&
                  new Date(a.date_limite_prise_fonction) < new Date();

                return (
                  <tr key={a.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {a.agent?.nom} {a.agent?.prenom}
                      </p>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500">{a.matricule_snapshot || "—"}</p>
                    </td>

                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                      {a.ancien_service ? `${a.ancien_service} — ${a.ancien_region}` : "Première affectation"}
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        {a.nouveau_service} — {a.nouveau_region}
                      </span>
                      {a.nouveau_fonction && (
                        <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{a.nouveau_fonction}</p>
                      )}
                    </td>

                    <td className="px-4 py-3 text-center text-gray-600 dark:text-gray-400">
                      {a.is_geographique ? "Oui" : "Non"}
                    </td>

                    <td className="px-4 py-3">
                      <div className="text-gray-700 dark:text-gray-300">{a.numero_decision ?? "-"}</div>
                      <small className="text-gray-400 dark:text-gray-500 text-[10px]">{formatDate(a.date_decision)}</small>
                    </td>

                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${STATUT_STYLES[a.statut] || "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"}`}>
                        {statutInfo?.label ?? a.statut}
                      </span>
                      {enRetard && (
                        <p className="text-[9px] text-red-600 dark:text-red-400 mt-1">Délai dépassé (art. 12)</p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end items-center gap-1 flex-wrap">
                        {a.statut === "proposee" && (
                          <button
                            disabled={busyId === a.id}
                            onClick={() => changerStatut(a, { statut: "validee" })}
                            className="text-[10px] font-medium bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 px-2 py-1 rounded hover:bg-blue-100 dark:hover:bg-blue-500/20 disabled:opacity-50 transition-colors"
                          >
                            Valider
                          </button>
                        )}

                        {a.statut === "validee" && (
                          <button
                            disabled={busyId === a.id}
                            onClick={() => changerStatut(a, {
                              statut: "notifiee",
                              date_notification: new Date().toISOString().slice(0, 10),
                            })}
                            className="text-[10px] font-medium bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 px-2 py-1 rounded hover:bg-amber-100 dark:hover:bg-amber-500/20 disabled:opacity-50 transition-colors"
                          >
                            Notifier
                          </button>
                        )}

                        {a.statut === "notifiee" && (
                          <button
                            disabled={busyId === a.id}
                            onClick={() => changerStatut(a, {
                              statut: "rejoint",
                              date_prise_fonction_effective: new Date().toISOString().slice(0, 10),
                            })}
                            className="text-[10px] font-medium bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-1 rounded hover:bg-emerald-100 dark:hover:bg-emerald-500/20 disabled:opacity-50 transition-colors"
                          >
                            Prise de fonction
                          </button>
                        )}

                        <button onClick={() => setEditingId(a.id)} className="p-1.5 rounded text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors" title="Modifier">
                          <FaEdit className="w-3 h-3" />
                        </button>

                        <button onClick={() => setViewingId(a.id)} className="p-1.5 rounded text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors" title="Voir">
                          <FaEye className="w-3 h-3" />
                        </button>

                        <button onClick={() => setDeleting(a)} className="p-1.5 rounded text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors" title="Supprimer">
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

      {deleting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md text-center border border-gray-200 dark:border-gray-800">
            <FaExclamationTriangle className="mx-auto text-red-500 dark:text-red-400 w-8 h-8" />
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mt-3">Supprimer cette affectation ?</h3>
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

      {editingId && (
        <Modifier id={editingId} onClose={() => setEditingId(null)} onRefresh={fetchData} />
      )}

      {viewingId && (
        <Details id={viewingId} onClose={() => setViewingId(null)} />
      )}
    </>
  );
}