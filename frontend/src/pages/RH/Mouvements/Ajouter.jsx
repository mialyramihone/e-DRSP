import { useState } from "react";
import { FaSave, FaTimes } from "react-icons/fa";
import api from "../../../lib/api";
import {
  API_MOUVEMENTS,
  MOTIFS,
  BASES_JURIDIQUES,
  emptyForm,
} from "./constants";
import InformationsGeographiques from "../Personnel/components/InformationsGeographiques";

export default function Ajouter({ agents, mode = "poste", type = "affectation", close, refresh }) {
  const [form, setForm] = useState({
    ...emptyForm,
    base_juridique: mode === "haut_emploi" ? "decret" : "decision_reglementaire",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const update = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const agent = agents.find((a) => String(a.id) === String(form.agent_id));

  const estGeographiqueIndicatif =
    !!agent &&
    (agent.region !== form.geographique.region ||
      agent.district !== form.geographique.district);

  const save = async () => {
    if (!form.agent_id) return setError("Veuillez sélectionner un agent.");
    if (!form.geographique.service)
      return setError("Le nouveau service est obligatoire.");
    if (!form.motif) return setError("Le motif est obligatoire (art. 6).");
    if (mode === "haut_emploi" && !form.numero_decision) {
      return setError(
        "Le numéro du décret/arrêté est obligatoire pour un haut emploi (art. 4)."
      );
    }
    if (estGeographiqueIndicatif && !form.credit_disponible) {
      return setError(
        "Affectation géographique : confirmez que les crédits sont disponibles (art. 7)."
      );
    }

    setSaving(true);
    setError(null);

    try {
      await api.post(API_MOUVEMENTS, {
        agent_id: form.agent_id,
        type,

        ancien_service: agent?.service ?? null,
        ancien_region: agent?.region ?? null,
        ancien_district: agent?.district ?? null,
        ancien_commune: agent?.commune ?? null,
        ancien_nom_formation_sanitaire: agent?.nom_formation_sanitaire ?? null,
        ancien_type_formation_sanitaire: agent?.type_formation_sanitaire ?? null,
        ancien_fonction: agent?.fonction ?? null,

        nouveau_region: form.geographique.region,
        nouveau_district: form.geographique.district,
        nouveau_commune: form.geographique.commune,
        nouveau_nom_formation_sanitaire: form.geographique.nomFS,
        nouveau_type_formation_sanitaire: form.geographique.typeFS,
        nouveau_service: form.geographique.service,
        nouveau_fonction: form.nouvelle_fonction,

        base_juridique: form.base_juridique,
        numero_decision: form.numero_decision,
        date_decision: form.date_decision || null,

        motif: form.motif,
        motif_detail: form.motif_detail,

        voeu_agent_pris_en_compte: form.voeu_agent_pris_en_compte,
        rapprochement_epoux: form.rapprochement_epoux,

        credit_disponible: form.credit_disponible,
        tient_compte_vacances_scolaires: form.tient_compte_vacances_scolaires,
        indemnite_transport: form.indemnite_transport || null,
        indemnite_demenagement: form.indemnite_demenagement || null,
        indemnite_eloignement: form.indemnite_eloignement || null,

        date_notification: form.date_notification || null,
        observations: form.observations,

        statut: "proposee",
      });

      await refresh();
      close();
    } catch (e) {
      setError(e.response?.data?.message || "Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const inputBase =
    "border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-green-600";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="font-bold text-lg text-green-800">
              {mode === "haut_emploi"
                ? `Nouvelle ${type} — Haut emploi de l'État`
                : `Nouvelle ${type}`}
            </h2>
            <p className="text-xs text-gray-500">
              {mode === "haut_emploi"
                ? "Nomination par décret ou arrêté (art. 4)"
                : "Poste vacant — Décision réglementaire (art. 4)"}
            </p>
          </div>
          <button
            onClick={close}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-md"
          >
            <FaTimes />
          </button>
        </div>

        <label className="text-xs font-medium text-gray-600">Agent</label>
        <select
          className={inputBase + " mt-1"}
          value={form.agent_id}
          onChange={(e) => update("agent_id", e.target.value)}
        >
          <option value="">Choisir agent</option>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nom} {a.prenom} — {a.matricule || "sans matricule"}
            </option>
          ))}
        </select>

        {agent && (
          <div className="text-xs text-gray-500 mt-2 bg-gray-50 rounded-lg p-3 grid grid-cols-2 gap-1">
            <span>Matricule : {agent.matricule || "—"}</span>
            <span>Corps : {agent.corps || "—"}</span>
            <span>
              Classe / échelon : {agent.classe || "—"} / {agent.echelon || "—"}
            </span>
            <span>
              Poste actuel : {agent.fonction || "Aucun (première affectation)"}
            </span>
            <span className="col-span-2">
              Localisation actuelle : {agent.service || "—"} — {agent.commune || "—"},{" "}
              {agent.district || "—"}
            </span>
          </div>
        )}

        <div className="mt-4">
          <p className="text-sm font-semibold text-green-900 mb-1">
            Nouvelle affectation
          </p>
          <InformationsGeographiques
            value={form.geographique}
            onChange={(k, v) =>
              setForm((prev) => ({
                ...prev,
                geographique: { ...prev.geographique, [k]: v },
              }))
            }
          />
        </div>

        <div className="mt-4">
          <label className="text-xs font-medium text-gray-600">
            Nouvelle fonction
          </label>
          <input
            className={inputBase + " mt-1"}
            value={form.nouvelle_fonction}
            onChange={(e) => update("nouvelle_fonction", e.target.value)}
            placeholder="Ex : Chef de service, Sage-femme, Médecin chef..."
          />
        </div>

        {estGeographiqueIndicatif && (
          <div className="bg-orange-50 border border-orange-200 text-orange-800 text-xs rounded-lg p-3 mt-4">
            Ce changement traverse une circonscription différente : il sera classé
            <strong> affectation géographique</strong> (art. 3), soumise à la
            disponibilité de crédits (art. 7).
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div>
            <label className="text-xs font-medium text-gray-600">
              Motif (art. 6)
            </label>
            <select
              className={inputBase + " mt-1"}
              value={form.motif}
              onChange={(e) => update("motif", e.target.value)}
            >
              <option value="">Choisir motif</option>
              {MOTIFS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">
              Base juridique (art. 4)
            </label>
            <select
              className={inputBase + " mt-1"}
              value={form.base_juridique}
              onChange={(e) => update("base_juridique", e.target.value)}
            >
              {BASES_JURIDIQUES.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">
              {mode === "haut_emploi"
                ? "Numéro du décret/arrêté"
                : "Numéro de décision"}
            </label>
            <input
              className={inputBase + " mt-1"}
              value={form.numero_decision}
              onChange={(e) => update("numero_decision", e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">
              Date de la décision
            </label>
            <input
              type="date"
              className={inputBase + " mt-1"}
              value={form.date_decision}
              onChange={(e) => update("date_decision", e.target.value)}
            />
          </div>

          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-600">
              Date de notification (art. 12)
            </label>
            <input
              type="date"
              className={inputBase + " mt-1"}
              value={form.date_notification}
              onChange={(e) => update("date_notification", e.target.value)}
            />
            <p className="text-[10px] text-gray-400 mt-1">
              La date limite de prise de fonction (+15 jours) sera calculée automatiquement.
            </p>
          </div>
        </div>

        <textarea
          className={inputBase + " mt-4"}
          rows={2}
          placeholder="Détail du motif (optionnel)"
          value={form.motif_detail}
          onChange={(e) => update("motif_detail", e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3 mt-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.voeu_agent_pris_en_compte}
              onChange={(e) =>
                update("voeu_agent_pris_en_compte", e.target.checked)
              }
            />
            Vœu de l'agent pris en compte (art. 10)
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.rapprochement_epoux}
              onChange={(e) => update("rapprochement_epoux", e.target.checked)}
            />
            Rapprochement des époux (art. 9)
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.credit_disponible}
              onChange={(e) => update("credit_disponible", e.target.checked)}
            />
            Crédits disponibles (art. 7)
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.tient_compte_vacances_scolaires}
              onChange={(e) =>
                update("tient_compte_vacances_scolaires", e.target.checked)
              }
            />
            Tient compte des vacances scolaires (art. 7)
          </label>
        </div>

        {estGeographiqueIndicatif && (
          <div className="grid grid-cols-3 gap-3 mt-3">
            <div>
              <label className="text-[10px] font-medium text-gray-600">
                Indemnité transport
              </label>
              <input
                type="number"
                className={inputBase + " mt-1"}
                value={form.indemnite_transport}
                onChange={(e) => update("indemnite_transport", e.target.value)}
              />
            </div>
            <div>
              <label className="text-[10px] font-medium text-gray-600">
                Indemnité déménagement
              </label>
              <input
                type="number"
                className={inputBase + " mt-1"}
                value={form.indemnite_demenagement}
                onChange={(e) =>
                  update("indemnite_demenagement", e.target.value)
                }
              />
            </div>
            <div>
              <label className="text-[10px] font-medium text-gray-600">
                Indemnité éloignement (art. 8)
              </label>
              <input
                type="number"
                className={inputBase + " mt-1"}
                value={form.indemnite_eloignement}
                onChange={(e) =>
                  update("indemnite_eloignement", e.target.value)
                }
              />
            </div>
          </div>
        )}

        <textarea
          className={inputBase + " mt-4"}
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
          <button
            onClick={close}
            className="border border-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
            disabled={saving}
          >
            Annuler
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 text-sm font-medium"
          >
            <FaSave />
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}