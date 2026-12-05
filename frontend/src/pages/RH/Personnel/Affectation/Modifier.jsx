
import { useEffect, useState } from "react";
import {
  FaTimes,
  FaSpinner,
  FaExchangeAlt,
} from "react-icons/fa";

import api from "../../../../lib/api";

import {
  API_MOUVEMENTS,
  MOTIFS,
  BASES_JURIDIQUES,
  STATUTS,
  formatDate,
  toInputDate,
} from "./constants";

import InformationsGeographiques from "../components/InformationsGeographiques";

export default function Modifier({ id, onClose, onRefresh }) {
  const [data, setData] = useState(null);
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    const chargerMouvement = async () => {
      try {
        setLoading(true);
        setError(null);

        const r = await api.get(`${API_MOUVEMENTS}/${id}`);
        const d = r.data.data ?? r.data;

        setData(d);
        setInitialData(d);
        setIsDirty(false);
      } catch (e) {
        console.error("Erreur chargement affectation :", e);
        setError(
          e.response?.data?.message || "Erreur de chargement"
        );
      } finally {
        setLoading(false);
      }
    };

    chargerMouvement();
  }, [id]);

  const modifiable = data?.statut === "proposee";

  const update = (key, value) => {
    setData((prev) => ({
      ...prev,
      [key]: value,
    }));

    if (!isDirty) setIsDirty(true);
  };

  const updateGeo = (key, value) => {
    const map = {
      region: "nouveau_region",
      district: "nouveau_district",
      commune: "nouveau_commune",
      nomFS: "nouveau_nom_formation_sanitaire",
      typeFS: "nouveau_type_formation_sanitaire",
      service: "nouveau_service",
    };

    setData((prev) => ({
      ...prev,
      [map[key]]: value,
    }));

    if (!isDirty) setIsDirty(true);
  };

  const handleFermerClick = () => {
    if (isDirty) {
      setConfirmAction("cancel");
    } else {
      onClose();
    }
  };

  const handleEnregistrerClick = () => {
    setConfirmAction("save");
  };

  const confirmCancel = () => {
    setConfirmAction(null);
    onClose();
  };

  const confirmSave = async () => {
    setConfirmAction(null);
    setSaving(true);
    setError(null);

    try {
      const payload = modifiable
        ? {
            nouveau_region: data.nouveau_region,
            nouveau_district: data.nouveau_district,
            nouveau_commune: data.nouveau_commune,
            nouveau_nom_formation_sanitaire:
              data.nouveau_nom_formation_sanitaire,
            nouveau_type_formation_sanitaire:
              data.nouveau_type_formation_sanitaire,
            nouveau_service: data.nouveau_service,
            nouveau_fonction: data.nouveau_fonction,
            base_juridique: data.base_juridique,
            numero_decision: data.numero_decision,
            date_decision: data.date_decision,
            motif: data.motif,
            motif_detail: data.motif_detail,
            voeu_agent_pris_en_compte:
              data.voeu_agent_pris_en_compte,
            rapprochement_epoux: data.rapprochement_epoux,
            credit_disponible: data.credit_disponible,
            tient_compte_vacances_scolaires:
              data.tient_compte_vacances_scolaires,
            indemnite_transport: data.indemnite_transport,
            indemnite_demenagement:
              data.indemnite_demenagement,
            indemnite_eloignement:
              data.indemnite_eloignement,
            date_notification: data.date_notification,
            observations: data.observations,
            statut: data.statut,
          }
        : {
            statut: data.statut,
            date_notification: data.date_notification,
            date_prise_fonction_effective:
              data.date_prise_fonction_effective,
            observations: data.observations,
          };

      await api.put(`${API_MOUVEMENTS}/${id}`, payload);

      if (onRefresh) {
        await onRefresh();
      }

      onClose();
    } catch (e) {
      console.error("Erreur modification affectation :", e);

      const errors = e.response?.data?.errors;

      if (e.response?.status === 422 && errors) {
        setError(
          Object.values(errors).flat().join(" ") ||
          "Données invalides."
        );
      } else {
        setError(
          e.response?.data?.message ||
          "Impossible de modifier l'affectation."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
        <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
          <div className="flex items-center justify-center p-12">
            <div className="flex items-center gap-2 text-gray-400">
              <FaSpinner className="animate-spin" size={20} />
              <span>Chargement...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl animate-scaleIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-linear-to-br from-green-100 to-green-200 p-2.5 rounded-xl">
              <FaExchangeAlt className="text-green-700" size={16} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Modifier l'affectation
              </h2>

              <p className="text-xs text-gray-500">
                {data.agent?.nom} {data.agent?.prenom} —{" "}
                {data.matricule_snapshot || "—"}
              </p>
            </div>
          </div>

          <button
            onClick={handleFermerClick}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-xl transition-colors"
          >
            <FaTimes size={16} />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <div className="space-y-4">
            {!modifiable && (
              <div className="bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded-lg p-3">
                Cette affectation est au statut «{" "}
                {STATUTS.find((s) => s.value === data.statut)?.label} » :
                seuls le suivi (statut, dates, observations) reste
                modifiable. Le poste ne peut plus être changé.
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-2.5">
                {error}
              </div>
            )}

            <section className="bg-white rounded-xl shadow p-4">
              <InformationsGeographiques
                value={{
                  region: data.nouveau_region || "HAUTE MATSIATRA",
                  district: data.nouveau_district || "",
                  commune: data.nouveau_commune || "",
                  nomFS:
                    data.nouveau_nom_formation_sanitaire || "",
                  typeFS:
                    data.nouveau_type_formation_sanitaire || "",
                  service: data.nouveau_service || "",
                }}
                onChange={modifiable ? updateGeo : () => {}}
              />
            </section>

            <section className="bg-white rounded-xl shadow p-4">
              <h2 className="text-base font-bold text-green-900 mb-3">
                Décision et suivi
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Motif
                  </label>

                  <select
                    disabled={!modifiable}
                    className="border p-2.5 rounded-lg w-full mt-1 disabled:bg-gray-100"
                    value={data.motif ?? ""}
                    onChange={(e) => update("motif", e.target.value)}
                  >
                    <option value="">Sélectionner</option>
                    {MOTIFS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Base juridique
                  </label>

                  <select
                    disabled={!modifiable}
                    className="border p-2.5 rounded-lg w-full mt-1 disabled:bg-gray-100"
                    value={data.base_juridique ?? "decision_reglementaire"}
                    onChange={(e) =>
                      update("base_juridique", e.target.value)
                    }
                  >
                    {BASES_JURIDIQUES.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Numéro décision
                  </label>

                  <input
                    disabled={!modifiable}
                    className="border p-2.5 rounded-lg w-full mt-1 disabled:bg-gray-100"
                    value={data.numero_decision ?? ""}
                    onChange={(e) =>
                      update("numero_decision", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Date décision
                  </label>

                  <input
                    type="date"
                    disabled={!modifiable}
                    className="border p-2.5 rounded-lg w-full mt-1 disabled:bg-gray-100"
                    value={toInputDate(data.date_decision)}
                    onChange={(e) =>
                      update("date_decision", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Date de notification
                  </label>

                  <input
                    type="date"
                    className="border p-2.5 rounded-lg w-full mt-1"
                    value={toInputDate(data.date_notification)}
                    onChange={(e) =>
                      update("date_notification", e.target.value)
                    }
                  />

                  {data.date_limite_prise_fonction && (
                    <p className="text-[10px] text-gray-400 mt-1">
                      Délai limite (art. 12) :{" "}
                      {formatDate(data.date_limite_prise_fonction)}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Date de prise de fonction
                  </label>

                  <input
                    type="date"
                    className="border p-2.5 rounded-lg w-full mt-1"
                    value={toInputDate(
                      data.date_prise_fonction_effective
                    )}
                    onChange={(e) =>
                      update(
                        "date_prise_fonction_effective",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="col-span-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Statut
                  </label>

                  <select
                    className="border p-2.5 rounded-lg w-full mt-1"
                    value={data.statut ?? "proposee"}
                    onChange={(e) => update("statut", e.target.value)}
                  >
                    {STATUTS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <textarea
                className="border p-2.5 rounded-lg w-full mt-4"
                rows={2}
                placeholder="Observations"
                value={data.observations ?? ""}
                onChange={(e) =>
                  update("observations", e.target.value)
                }
              />
            </section>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={handleFermerClick}
                disabled={saving}
                className="border border-gray-300 text-gray-700 px-4 py-1.5 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 text-sm"
              >
                Annuler
              </button>

              <button
                onClick={handleEnregistrerClick}
                disabled={saving}
                className="bg-green-900 text-white px-4 py-1.5 rounded-lg hover:bg-green-800 transition-colors disabled:opacity-50 flex items-center gap-1.5 text-sm"
              >
                {saving && (
                  <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {confirmAction && (
        <ConfirmModal
          type={confirmAction}
          onCancel={() => setConfirmAction(null)}
          onConfirm={
            confirmAction === "cancel"
              ? confirmCancel
              : confirmSave
          }
        />
      )}
    </div>
  );
}

function ConfirmModal({ type, onCancel, onConfirm }) {
  const isCancel = type === "cancel";

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 animate-fadeIn"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`h-1 ${
            isCancel ? "bg-red-500" : "bg-green-700"
          }`}
        />

        <div className="p-5">
          <div className="flex items-start gap-3">
            <div
              className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                isCancel ? "bg-red-100" : "bg-green-100"
              }`}
            >
              {isCancel ? (
                <svg
                  className="w-5 h-5 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008H12v-.008z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5 text-green-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              )}
            </div>

            <div className="flex-1 pt-0.5">
              <h3 className="text-base font-semibold text-gray-900 mb-0.5">
                {isCancel
                  ? "Quitter sans enregistrer ?"
                  : "Confirmer l'enregistrement"}
              </h3>

              <p className="text-xs text-gray-500 leading-relaxed">
                {isCancel
                  ? "Des modifications ont été apportées. Si vous continuez, elles seront définitivement perdues."
                  : "Vérifiez que toutes les informations saisies sont correctes avant de les enregistrer."}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button
              onClick={onCancel}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              Retour
            </button>

            <button
              onClick={onConfirm}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-colors ${
                isCancel
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-green-800 hover:bg-green-900"
              }`}
            >
              {isCancel ? "Oui, quitter" : "Oui, enregistrer"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
