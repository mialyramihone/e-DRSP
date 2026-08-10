import { useEffect, useState } from "react";
import {
  FaEdit, FaEye, FaTrashAlt,
  FaInbox, FaExclamationTriangle, FaSpinner
} from "react-icons/fa";

import api from "../../../../lib/api";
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
      const response = await api.get('/mouvements-personnel?type=affectation');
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

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <FaSpinner className="animate-spin text-green-900" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <button 
          onClick={fetchData}
          className="mt-4 px-4 py-2 bg-green-900 text-white rounded-lg hover:bg-green-800"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <>
      {enRetardNonSignalees.length > 0 && (
        <div className="m-4 mb-0 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 flex items-center gap-2 text-xs">
          <FaExclamationTriangle size={12} />
          {enRetardNonSignalees.length} agent(s) ont dépassé le délai de 15 jours pour rejoindre leur poste (art. 12).
        </div>
      )}

      <div className="px-3 py-1.5 text-[10px] text-gray-400 bg-gray-50 border-b">
        {loading ? "Chargement..." : `${filteredData.length} affectation(s) trouvée(s)`}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-2.5 text-left font-medium text-gray-600">Agent</th>
              <th className="p-2.5 text-left font-medium text-gray-600">Ancien poste</th>
              <th className="p-2.5 text-left font-medium text-gray-600">Nouveau poste</th>
              <th className="p-2.5 text-center font-medium text-gray-600">Géo.</th>
              <th className="p-2.5 text-left font-medium text-gray-600">Décision</th>
              <th className="p-2.5 text-left font-medium text-gray-600">Statut</th>
              <th className="p-2.5 text-right font-medium text-gray-600">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredData.length === 0 && (
              <tr>
                <td colSpan="7" className="py-10 text-center text-gray-400">
                  <FaInbox className="mx-auto mb-1.5" size={22} />
                  Aucune affectation trouvée
                </td>
              </tr>
            )}

            {filteredData.map((a) => {
              const statutInfo = STATUTS.find((s) => s.value === a.statut);
              const enRetard = a.statut === "notifiee" &&
                a.date_limite_prise_fonction &&
                new Date(a.date_limite_prise_fonction) < new Date();

              return (
                <tr key={a.id} className="border-b hover:bg-gray-50 transition">
                  <td className="p-2.5">
                    <p className="font-medium text-xs">{a.agent?.nom} {a.agent?.prenom}</p>
                    <p className="text-[10px] text-gray-400">{a.matricule_snapshot || "—"}</p>
                  </td>

                  <td className="p-2.5">
                    {a.ancien_service ? `${a.ancien_service} — ${a.ancien_region}` : "Première affectation"}
                  </td>

                  <td className="p-2.5">
                    <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded text-[10px]">
                      {a.nouveau_service} — {a.nouveau_region}
                    </span>
                    {a.nouveau_fonction && (
                      <p className="text-[10px] text-gray-400 mt-0.5">{a.nouveau_fonction}</p>
                    )}
                  </td>

                  <td className="p-2.5 text-center">{a.is_geographique ? "Oui" : "Non"}</td>

                  <td className="p-2.5">
                    <div>{a.numero_decision ?? "-"}</div>
                    <small className="text-gray-400 text-[10px]">{formatDate(a.date_decision)}</small>
                  </td>

                  <td className="p-2.5">
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${STATUT_STYLES[a.statut] || "bg-gray-100 text-gray-500"}`}>
                      {statutInfo?.label ?? a.statut}
                    </span>
                    {enRetard && (
                      <p className="text-[9px] text-red-600 mt-0.5">Délai dépassé (art. 12)</p>
                    )}
                  </td>

                  <td className="p-2.5">
                    <div className="flex justify-end items-center gap-1 flex-wrap">
                      {a.statut === "proposee" && (
                        <button
                          disabled={busyId === a.id}
                          onClick={() => changerStatut(a, { statut: "validee" })}
                          className="text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded hover:bg-blue-100 disabled:opacity-50"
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
                          className="text-[10px] bg-yellow-50 text-yellow-700 px-2 py-1 rounded hover:bg-yellow-100 disabled:opacity-50"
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
                          className="text-[10px] bg-green-50 text-green-700 px-2 py-1 rounded hover:bg-green-100 disabled:opacity-50"
                        >
                          Prise de fonction
                        </button>
                      )}

                      <button onClick={() => setEditingId(a.id)} className="p-1.5 hover:bg-blue-50 text-blue-600 rounded">
                        <FaEdit size={12} />
                      </button>

                      <button onClick={() => setViewingId(a.id)} className="p-1.5 hover:bg-green-50 text-green-700 rounded">
                        <FaEye size={12} />
                      </button>

                      <button onClick={() => setDeleting(a)} className="p-1.5 hover:bg-red-50 text-red-500 rounded">
                        <FaTrashAlt size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {deleting && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-md text-center">
            <FaExclamationTriangle className="mx-auto text-red-500 text-3xl" />
            <h3 className="font-bold text-base mt-2">Supprimer cette affectation ?</h3>
            <p className="mt-1.5 text-sm">{deleting.agent?.nom} {deleting.agent?.prenom}</p>
            <div className="flex gap-2.5 mt-4">
              <button onClick={() => setDeleting(null)} className="flex-1 border rounded p-1.5 text-sm">Annuler</button>
              <button
                onClick={supprimer}
                disabled={busyId === deleting.id}
                className="flex-1 bg-red-600 text-white rounded p-1.5 text-sm disabled:opacity-50"
              >
                {busyId === deleting.id ? "Suppression..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingId && (
        <Modifier
          id={editingId}
          onClose={() => setEditingId(null)}
          onRefresh={fetchData}
        />
      )}

      {viewingId && (
        <Details
          id={viewingId}
          onClose={() => setViewingId(null)}
        />
      )}
    </>
  );
}