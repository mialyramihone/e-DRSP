import { useState } from "react";
import { FaEdit, FaEye, FaTrashAlt, FaInbox } from "react-icons/fa";

import api from "../../../../lib/api";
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
            <div className="px-3 py-1.5 text-[10px] text-gray-400 bg-gray-50 border-b">
                {loading ? "Chargement..." : `${mouvements.length} mutation(s) trouvée(s)`}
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
                        {loading && (
                            <tr>
                                <td colSpan="7" className="text-center p-8 text-gray-400">Chargement...</td>
                            </tr>
                        )}

                        {!loading && mouvements.length === 0 && (
                            <tr>
                                <td colSpan="7" className="py-10 text-center text-gray-400">
                                    <FaInbox className="mx-auto mb-1.5" size={22} />
                                    Aucune mutation trouvée
                                </td>
                            </tr>
                        )}

                        {!loading && mouvements.map((m) => {
                            const statutInfo = STATUTS.find((s) => s.value === m.statut);
                            const enRetard = m.statut === "notifiee"
                                && m.date_limite_prise_fonction
                                && new Date(m.date_limite_prise_fonction) < new Date();

                            return (
                                <tr key={m.id} className="border-b hover:bg-gray-50 transition">
                                    <td className="p-2.5">
                                        <p className="font-medium text-xs">{m.agent?.nom} {m.agent?.prenom}</p>
                                        <p className="text-[10px] text-gray-400">{m.matricule_snapshot || "—"}</p>
                                    </td>

                                    <td className="p-2.5">
                                        {m.ancien_service ?? "—"}
                                        {m.ancien_region && <span className="text-gray-400"> — {m.ancien_region}</span>}
                                    </td>

                                    <td className="p-2.5">
                                        <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded text-[10px]">
                                            {m.nouveau_service ?? "—"}
                                        </span>
                                    </td>

                                    <td className="p-2.5 text-center">{m.is_geographique ? "Oui" : "Non"}</td>

                                    <td className="p-2.5">
                                        <div>{m.numero_decision ?? "-"}</div>
                                        <small className="text-gray-400 text-[10px]">{formatDate(m.date_decision)}</small>
                                    </td>

                                    <td className="p-2.5">
                                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${STATUT_STYLES[m.statut] || "bg-gray-100 text-gray-500"}`}>
                                            {statutInfo?.label ?? m.statut}
                                        </span>
                                        {enRetard && (
                                            <p className="text-[9px] text-red-600 mt-0.5">Délai dépassé (art. 12)</p>
                                        )}
                                    </td>

                                    <td className="p-2.5">
                                        <div className="flex justify-end gap-1">
                                            <button
                                                onClick={() => setEditingId(m.id)}
                                                className="p-1.5 hover:bg-blue-50 text-blue-600 rounded"
                                                title="Modifier"
                                            >
                                                <FaEdit size={12} />
                                            </button>
                                            <button
                                                onClick={() => setViewingId(m.id)}
                                                className="p-1.5 hover:bg-green-50 text-green-700 rounded"
                                                title="Voir le détail"
                                            >
                                                <FaEye size={12} />
                                            </button>
                                            <button
                                                onClick={() => setDeleting(m)}
                                                className="p-1.5 hover:bg-red-50 text-red-500 rounded"
                                                title="Supprimer"
                                            >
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

            {editingId && (
                <Modifier
                    id={editingId}
                    close={() => setEditingId(null)}
                    refresh={refresh}
                />
            )}

            {viewingId && (
                <Details
                    id={viewingId}
                    close={() => setViewingId(null)}
                />
            )}

            {deleting && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl p-5 w-full max-w-md text-center">
                        <FaTrashAlt className="mx-auto text-red-500 text-2xl mb-2" />
                        <h3 className="font-bold text-base">Supprimer cette mutation ?</h3>
                        <p className="mt-1.5 text-sm">{deleting.agent?.nom} {deleting.agent?.prenom}</p>
                        <div className="flex gap-2.5 mt-4">
                            <button onClick={() => setDeleting(null)} className="flex-1 border rounded p-1.5 text-sm">
                                Annuler
                            </button>
                            <button
                                onClick={supprimer}
                                disabled={busyId === deleting.id}
                                className="flex-1 bg-red-600 text-white rounded p-1.5 text-sm"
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