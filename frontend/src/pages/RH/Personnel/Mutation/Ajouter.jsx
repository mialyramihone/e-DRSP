import { useState } from "react";
import { FaSave, FaTimes } from "react-icons/fa";

import api from "../../../../lib/api";
import { API_MOUVEMENTS, MOTIFS, emptyForm } from "./constants";
import InformationsGeographiques from "../components/InformationsGeographiques";

export default function Ajouter({ agents, close, refresh }) {
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const update = (key, value) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const agentSelectionne = agents.find((a) => String(a.id) === String(form.agent_id));

    const save = async () => {
        if (!form.agent_id) return setError("Veuillez sélectionner un agent.");
        if (!form.motif) return setError("Le motif est obligatoire (art. 6).");
        if (!form.geographique.service) return setError("Le nouveau service est obligatoire.");
        if (!form.geographique.region) return setError("La nouvelle région est obligatoire.");

        // Art.3 : mutation géographique = changement de circonscription/Faritany
        const isGeographique =
            agentSelectionne?.region !== form.geographique.region ||
            agentSelectionne?.district !== form.geographique.district;

        // Art.7 : une mutation géographique doit être subordonnée aux crédits disponibles
        if (isGeographique && !form.credit_disponible) {
            setError(
                "Mutation géographique : les crédits (transport/déménagement) doivent être confirmés disponibles avant enregistrement (art. 7)."
            );
            return;
        }

        setSaving(true);
        setError(null);

        try {
            await api.post(API_MOUVEMENTS, {
                type: "mutation",
                agent_id: form.agent_id,

                // Ancien poste (art. 5) — pris sur la fiche agent actuelle
                // (le backend le renseigne aussi automatiquement via booted(), mais on l'envoie par sécurité)
                ancien_service: agentSelectionne?.service ?? null,
                ancien_region: agentSelectionne?.region ?? null,
                ancien_district: agentSelectionne?.district ?? null,
                ancien_commune: agentSelectionne?.commune ?? null,
                ancien_nom_formation_sanitaire: agentSelectionne?.nom_formation_sanitaire ?? null,
                ancien_type_formation_sanitaire: agentSelectionne?.type_formation_sanitaire ?? null,
                ancien_fonction: agentSelectionne?.fonction ?? null,

                // Nouveau poste — noms de champs alignés avec MouvementPersonnelController
                nouveau_region: form.geographique.region,
                nouveau_district: form.geographique.district,
                nouveau_commune: form.geographique.commune,
                nouveau_nom_formation_sanitaire: form.geographique.nomFS,
                nouveau_type_formation_sanitaire: form.geographique.typeFS,
                nouveau_service: form.geographique.service,
                nouveau_fonction: form.nouvelle_fonction || null,

                motif: form.motif,
                motif_detail: form.motif_detail,
                numero_decision: form.numero_decision,
                date_decision: form.date_decision || null,
                date_notification: form.date_notification || null,

                credit_disponible: form.credit_disponible,
                tient_compte_vacances_scolaires: form.tient_compte_vacances_scolaires,
                indemnite_transport: form.indemnite_transport || null,
                indemnite_demenagement: form.indemnite_demenagement || null,
                indemnite_eloignement: form.indemnite_eloignement || null,

                observations: form.observations,

                statut: "proposee"
            });

            await refresh();
            close();
        } catch (e) {
            setError(e.response?.data?.message || "Impossible d'enregistrer la mutation.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-bold text-lg">Nouvelle mutation</h2>
                    <button onClick={close}><FaTimes /></button>
                </div>

                <label className="text-xs font-medium text-gray-600">Agent</label>
                <select
                    className="border p-2 w-full rounded mt-1"
                    value={form.agent_id}
                    onChange={(e) => update("agent_id", e.target.value)}
                >
                    <option value="">Choisir agent</option>
                    {agents.map((a) => (
                        <option key={a.id} value={a.id}>
                            {a.nom} {a.prenom} {a.matricule ? `(${a.matricule})` : ""}
                        </option>
                    ))}
                </select>

                {agentSelectionne && (
                    <p className="text-xs text-gray-500 mt-1">
                        Poste actuel : {agentSelectionne.service || "—"} — {agentSelectionne.region}
                    </p>
                )}

                <div className="mt-4">
                    <p className="text-sm font-semibold text-green-900 mb-1">Nouvelle affectation</p>
                    <InformationsGeographiques
                        value={form.geographique}
                        onChange={(k, v) =>
                            setForm((prev) => ({
                                ...prev,
                                geographique: { ...prev.geographique, [k]: v }
                            }))
                        }
                    />
                </div>

                <div className="mt-4">
                    <label className="text-xs font-medium text-gray-600">Nouvelle fonction</label>
                    <input
                        className="border p-2 w-full rounded mt-1"
                        value={form.nouvelle_fonction}
                        onChange={(e) => update("nouvelle_fonction", e.target.value)}
                        placeholder="Ex : Chef de service, Sage-femme, Médecin chef..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                    <div>
                        <label className="text-xs font-medium text-gray-600">Motif (art. 6)</label>
                        <select
                            className="border p-2 w-full rounded mt-1"
                            value={form.motif}
                            onChange={(e) => update("motif", e.target.value)}
                        >
                            <option value="">Choisir motif</option>
                            {MOTIFS.map((m) => (
                                <option key={m.value} value={m.value}>{m.label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="text-xs font-medium text-gray-600">Numéro décision</label>
                        <input
                            className="border p-2 w-full rounded mt-1"
                            value={form.numero_decision}
                            onChange={(e) => update("numero_decision", e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="text-xs font-medium text-gray-600">Date décision</label>
                        <input
                            type="date"
                            className="border p-2 w-full rounded mt-1"
                            value={form.date_decision}
                            onChange={(e) => update("date_decision", e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="text-xs font-medium text-gray-600">Date notification (art. 12)</label>
                        <input
                            type="date"
                            className="border p-2 w-full rounded mt-1"
                            value={form.date_notification}
                            onChange={(e) => update("date_notification", e.target.value)}
                        />
                    </div>
                </div>

                <textarea
                    className="border p-2 w-full rounded mt-4"
                    rows={2}
                    placeholder="Détail du motif (optionnel)"
                    value={form.motif_detail}
                    onChange={(e) => update("motif_detail", e.target.value)}
                />

                <label className="flex items-center gap-2 mt-4 text-sm">
                    <input
                        type="checkbox"
                        checked={form.credit_disponible}
                        onChange={(e) => update("credit_disponible", e.target.checked)}
                    />
                    Crédits disponibles (transport/déménagement — art. 7)
                </label>

                <label className="flex items-center gap-2 mt-2 text-sm">
                    <input
                        type="checkbox"
                        checked={form.tient_compte_vacances_scolaires}
                        onChange={(e) => update("tient_compte_vacances_scolaires", e.target.checked)}
                    />
                    Tient compte des vacances scolaires (art. 7)
                </label>

                {form.credit_disponible && (
                    <div className="grid grid-cols-3 gap-3 mt-3">
                        <div>
                            <label className="text-[10px] font-medium text-gray-600">Indemnité transport</label>
                            <input
                                type="number"
                                className="border p-2 w-full rounded mt-1"
                                value={form.indemnite_transport}
                                onChange={(e) => update("indemnite_transport", e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-medium text-gray-600">Indemnité déménagement</label>
                            <input
                                type="number"
                                className="border p-2 w-full rounded mt-1"
                                value={form.indemnite_demenagement}
                                onChange={(e) => update("indemnite_demenagement", e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-medium text-gray-600">Indemnité éloignement</label>
                            <input
                                type="number"
                                className="border p-2 w-full rounded mt-1"
                                value={form.indemnite_eloignement}
                                onChange={(e) => update("indemnite_eloignement", e.target.value)}
                            />
                        </div>
                    </div>
                )}

                <textarea
                    className="border p-2 w-full rounded mt-4"
                    rows={2}
                    placeholder="Observations"
                    value={form.observations}
                    onChange={(e) => update("observations", e.target.value)}
                />

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-2.5 mt-4">
                        {error}
                    </div>
                )}

                <div className="flex justify-end gap-3 mt-5">
                    <button onClick={close} className="border px-4 py-2 rounded" disabled={saving}>
                        Annuler
                    </button>
                    <button
                        onClick={save}
                        disabled={saving}
                        className="bg-green-900 text-white px-4 py-2 rounded flex items-center gap-2 disabled:opacity-50"
                    >
                        <FaSave />
                        {saving ? "Enregistrement..." : "Enregistrer"}
                    </button>
                </div>
            </div>
        </div>
    );
}