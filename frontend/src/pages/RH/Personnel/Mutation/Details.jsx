import { useEffect, useState } from "react";
import { FaTimes, FaSpinner, FaMapMarkerAlt, FaFileAlt, FaArrowsAltH } from "react-icons/fa";

import api from "../../../../lib/api";
import { API_MOUVEMENTS, STATUTS, STATUT_STYLES, MOTIFS, formatDate } from "./constants";

export default function Details({ id, close }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get(`${API_MOUVEMENTS}/${id}`)
            .then((r) => setData(r.data.data ?? r.data))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
                <div className="bg-white rounded-2xl w-full max-w-2xl flex items-center justify-center p-12 shadow-2xl">
                    <div className="flex items-center gap-2 text-gray-400">
                        <FaSpinner className="animate-spin" size={20} />
                        <span>Chargement...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (!data) return null;

    const statutInfo = STATUTS.find((s) => s.value === data.statut);
    const motifInfo = MOTIFS.find((m) => m.value === data.motif);

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-scaleIn">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="bg-linear-to-br from-green-100 to-green-200 p-2.5 rounded-xl">
                            <FaArrowsAltH className="text-green-700" size={16} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                {data.agent?.nom} {data.agent?.prenom}
                            </h2>
                            <p className="text-xs text-gray-500">
                                Matricule {data.matricule_snapshot || "—"} · Corps {data.corps_snapshot || "—"} ·
                                Classe {data.classe_snapshot || "—"} · Échelon {data.echelon_snapshot || "—"}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={close}
                        className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-xl transition-colors"
                    >
                        <FaTimes size={16} />
                    </button>
                </div>

                <div className="overflow-y-auto p-6 space-y-4">
                    <div className="flex justify-end">
                        <span className={`px-3 py-1 rounded-full text-xs ${STATUT_STYLES[data.statut] || "bg-gray-100"}`}>
                            {statutInfo?.label ?? data.statut}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="border rounded-xl p-4 bg-gray-50">
                            <h3 className="font-semibold text-sm text-gray-700 mb-2 flex items-center gap-1.5">
                                <FaMapMarkerAlt size={11} className="text-gray-400" />
                                Ancien poste
                            </h3>
                            <p className="text-sm">{data.ancien_service || "—"}</p>
                            <p className="text-xs text-gray-500">
                                {data.ancien_region} — {data.ancien_district}
                                {data.ancien_commune ? `, ${data.ancien_commune}` : ""}
                            </p>
                            <p className="text-xs text-gray-500">{data.ancien_fonction}</p>
                        </div>

                        <div className="border rounded-xl p-4 bg-green-50">
                            <h3 className="font-semibold text-sm text-gray-700 mb-2 flex items-center gap-1.5">
                                <FaMapMarkerAlt size={11} className="text-green-600" />
                                Nouveau poste
                            </h3>
                            <p className="text-sm">{data.nouveau_service}</p>
                            <p className="text-xs text-gray-500">
                                {data.nouveau_region} — {data.nouveau_district}
                                {data.nouveau_commune ? `, ${data.nouveau_commune}` : ""}
                            </p>
                            <p className="text-xs text-gray-500">{data.nouveau_fonction}</p>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                        <h3 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-1.5">
                            <FaFileAlt size={11} className="text-gray-400" />
                            Décision et suivi
                        </h3>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                            <Info label="Géographique (art. 3)" value={data.is_geographique ? "Oui" : "Non"} />
                            <Info label="Motif" value={motifInfo?.label ?? data.motif} />
                            <Info label="N° décision" value={data.numero_decision} />
                            <Info label="Date décision" value={formatDate(data.date_decision)} />
                            <Info label="Date notification" value={formatDate(data.date_notification)} />
                            <Info label="Délai limite (art. 12)" value={formatDate(data.date_limite_prise_fonction)} />
                            <Info label="Prise de fonction" value={formatDate(data.date_prise_fonction_effective)} />
                            <Info label="Crédits disponibles (art. 7)" value={data.credit_disponible ? "Oui" : "Non"} />
                            <Info
                                label="Vacances scolaires (art. 7)"
                                value={data.tient_compte_vacances_scolaires ? "Oui" : "Non"}
                            />
                        </div>

                        {data.is_geographique && (
                            <div className="grid grid-cols-3 gap-4 text-sm mt-3 pt-3 border-t border-gray-200">
                                <Info label="Indemnité transport" value={data.indemnite_transport} />
                                <Info label="Indemnité déménagement" value={data.indemnite_demenagement} />
                                <Info label="Indemnité éloignement" value={data.indemnite_eloignement} />
                            </div>
                        )}
                    </div>

                    {data.motif_detail && (
                        <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                            <h3 className="font-semibold text-sm text-gray-700 mb-1">Détail du motif</h3>
                            <p className="text-sm text-gray-600">{data.motif_detail}</p>
                        </div>
                    )}

                    {data.observations && (
                        <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                            <h3 className="font-semibold text-sm text-gray-700 mb-1">Observations</h3>
                            <p className="text-sm text-gray-600">{data.observations}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function Info({ label, value }) {
    return (
        <div>
            <p className="text-[10px] text-gray-400">{label}</p>
            <p className="font-medium">{value || "—"}</p>
        </div>
    );
}