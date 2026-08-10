import React, { useState, useEffect, useMemo } from "react";
import { FaCalendarPlus, FaPlus, FaTimes, FaInfoCircle } from "react-icons/fa";
import SelecteurAgent from "../components/SelecteurAgent";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const TYPE_CATEGORIES = [
  {
    key: "conges",
    label: "Congés",
    types: [
      {
        value: "Congé annuel",
        note: "2,5 j par mois de service, soit 30 j par an. La première fraction de 15 j est obligatoire et continue.",
      },
      {
        value: "Congé annuel cumulé",
        note: "Après six années de report de la deuxième fraction : 2 mois si des permissions d'absence ont été prises pendant ces six ans, ou 2 mois 20 j si aucune permission n'a été prise.",
        champsSupp: "cumulOption",
      },
      {
        value: "Congé pour formation",
        note: "Octroyé après avis favorable du ministre employeur. Non cumulable avec un autre congé.",
      },
      {
        value: "Congé pour éducation",
        note: "Domaines social, civique ou syndical. Non cumulable avec un autre congé.",
        champsSupp: "domaineEducation",
      },
      {
        value: "Congé de maladie",
        dureeMax: 30,
        unite: "j (renouvelable, maximum 3 mois par 12 mois glissants)",
        note: "Sur billet d'hôpital ou certificat médical. Avis du Conseil de Santé obligatoire au-delà d'un mois.",
      },
      {
        value: "Congé de cure thermale",
        dureeMax: 60,
        unite: "j (maximum 2 mois)",
        note: "Sur avis du Conseil de Santé. Suspensif, non cumulable avec un autre congé.",
        champsSupp: "lieuCure",
      },
      {
        value: "Congé de longue durée",
        dureeMax: 1825,
        unite: "j (périodes de 6 mois, maximum 5 ans, 8 ans si imputable au service)",
        note: "Tuberculose, maladie mentale, affection cancéreuse, poliomyélite ou lèpre, sur avis du Conseil de Santé. Non cumulable.",
      },
      {
        value: "Congé de maternité",
        dureeFixe: 90,
        note: "3 mois à solde entière. Non cumulable avec un autre congé.",
      },
      {
        value: "Congé de paternité",
        dureeFixe: 15,
        note: "15 jours à compter de la date d'accouchement. Non cumulable avec un autre congé.",
      },
    ],
  },
  {
    key: "permissions",
    label: "Permissions d'absence",
    types: [
      {
        value: "Permission d'absence",
        dureeMax: 20,
        unite: "j (cumul maximum sur six années consécutives)",
        note: "Réservée aux agents ayant opté pour le régime du congé annuel cumulé. N'est pas un droit : soumise aux nécessités de service.",
      },
    ],
  },
  {
    key: "autorisations",
    label: "Autorisations d'absence",
    types: [
      {
        value: "Autorisation d'absence ordinaire",
        dureeMax: 3,
        unite: "j (au-delà : imputée sur le congé annuel)",
        note: "Naissance, mariage de l'agent ou de son enfant, décès ou maladie grave du conjoint, du père, de la mère ou d'un enfant.",
        champsSupp: "evenementFamilial",
      },
      {
        value: "Autorisation d'absence spéciale (hospitalisation)",
        note: "Hospitalisation du conjoint ou d'un enfant à charge. Solde entière.",
      },
      {
        value: "Autorisation d'absence spéciale (candidature électorale)",
        dureeMax: 20,
        unite: "j maximum pendant la campagne électorale",
        note: "Agent candidat à une élection politique, dans l'impossibilité d'assurer ses fonctions.",
      },
      {
        value: "Autorisation d'absence spéciale (mandat syndical)",
        note: "Représentant mandaté d'une organisation syndicale, pour la durée du congrès ou de la réunion, délai de route non compris.",
      },
    ],
  },
];

const TYPE_CONFIG = TYPE_CATEGORIES.flatMap((c) =>
  c.types.map((t) => ({ ...t, categorie: c.key, categorieLabel: c.label }))
).reduce((acc, t) => {
  acc[t.value] = t;
  return acc;
}, {});

const emptyForm = {
  agent_id: "",
  type: "Congé annuel",
  dateDebut: "",
  nombreJours: "",
  optionCumule: false,
  domaineEducation: "social",
  lieuCure: "",
  evenementFamilial: "naissance",
  motif: "",
  notifierDirecteur: true,
};

function calculerDateFin(dateDebut, jours) {
  if (!dateDebut || !jours) return null;
  const d = new Date(dateDebut);
  d.setDate(d.getDate() + Number(jours) - 1);
  return d;
}

function buildPayload(form, categorie, dateFin) {
  return {
    agent_id: form.agent_id,
    type: form.type,
    categorie,
    date_debut: form.dateDebut,
    date_fin: dateFin ? dateFin.toISOString().slice(0, 10) : null,
    nombre_jours: form.nombreJours,
    option_cumule: form.optionCumule,
    domaine_education: form.domaineEducation,
    lieu_cure: form.lieuCure,
    evenement_familial: form.evenementFamilial,
    motif: form.motif,
    notifier_directeur: form.notifierDirecteur,
  };
}

export default function Demandes() {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [agents, setAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [soldeAgent, setSoldeAgent] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    fetchDemandes();
    fetchAgents();
  }, []);

  async function fetchDemandes() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.get("/conges/demandes");
      const json = res.data;
      setDemandes(Array.isArray(json) ? json : json.data ?? []);
    } catch (e) {
      console.error("Erreur de chargement", e);
      setLoadError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchAgents() {
    setLoadingAgents(true);
    try {
      const res = await api.get("/agents", { params: { per_page: 1000 } });
      const json = res.data;
      setAgents(Array.isArray(json) ? json : json.data ?? []);
    } catch (e) {
      console.error("Erreur de chargement des agents", e);
      setAgents([]);
    } finally {
      setLoadingAgents(false);
    }
  }

  async function fetchSolde(agentId) {
    try {
      const res = await api.get(`/conges/solde/${agentId}`);
      setSoldeAgent(res.data.reliquat);
    } catch (e) {
      console.error("Erreur de chargement du solde", e);
      setSoldeAgent(null);
    }
  }

  function updateForm(patch) {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
    setSaveError(null);
  }

  function selectAgent(agentId) {
    updateForm({ agent_id: agentId });
    setSoldeAgent(null);
    if (agentId) fetchSolde(agentId);
  }

  function selectType(type) {
    const cfg = TYPE_CONFIG[type];
    const patch = { type };

    if (cfg?.dureeFixe) {
      patch.nombreJours = cfg.dureeFixe;
    } else if (type === "Congé annuel cumulé") {
      patch.optionCumule = false;
      patch.nombreJours = 60;
    } else {
      patch.nombreJours = "";
    }
    updateForm(patch);
  }

  function toggleCumuleSansPermission(checked) {
    updateForm({
      optionCumule: checked,
      nombreJours: checked ? 80 : 60,
    });
  }

  function openModal() {
    setForm(emptyForm);
    setSoldeAgent(null);
    setDirty(false);
    setSaveError(null);
    setShowModal(true);
  }

  function requestClose() {
    dirty ? setShowConfirmClose(true) : setShowModal(false);
  }

  function confirmClose() {
    setShowConfirmClose(false);
    setShowModal(false);
    setForm(emptyForm);
    setDirty(false);
    setSaveError(null);
  }

  const agentSelectionne = agents.find((a) => String(a.id) === String(form.agent_id));
  const typeConfig = TYPE_CONFIG[form.type];
  const dateFin = calculerDateFin(form.dateDebut, form.nombreJours);

  const depasseSoldeAnnuel =
    form.type === "Congé annuel" &&
    soldeAgent !== null &&
    Number(form.nombreJours) > soldeAgent;

  const depasseDureeMax =
    typeConfig?.dureeMax &&
    Number(form.nombreJours) > typeConfig.dureeMax;

  async function handleSave() {
    if (!form.agent_id || !form.dateDebut || !form.nombreJours) {
      setSaveError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (depasseSoldeAnnuel) {
      setSaveError(
        `Le solde disponible (${soldeAgent} j) est inférieur à la durée demandée.`
      );
      return;
    }
    if (depasseDureeMax) {
      setSaveError(
        `La durée dépasse le maximum prévu pour ce type d'absence (${typeConfig.dureeMax} ${typeConfig.unite || "j"}).`
      );
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      const res = await api.post(
        "/conges/demandes",
        buildPayload(form, typeConfig?.categorie, dateFin)
      );
      const created = res.data.data ?? res.data;
      setDemandes((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
      setSaveError(e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaCalendarPlus className="text-green-700" />
            Demandes de congé, permission et autorisation d'absence
          </h1>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle demande
        </button>
      </div>

      {loadError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-4">
          {loadError}
        </div>
      )}

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Catégorie</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Début</th>
              <th className="text-left px-4 py-3">Fin</th>
              <th className="text-left px-4 py-3">Jours</th>
              <th className="text-left px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                  Chargement...
                </td>
              </tr>
            )}
            {!loading && !loadError && demandes.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                  Aucune demande enregistrée
                </td>
              </tr>
            )}
            {demandes.map((d) => {
              const cfg = TYPE_CONFIG[d.type];
              return (
                <tr key={d.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    {d.agent?.nom} {d.agent?.prenom}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {cfg?.categorieLabel || d.categorie || "—"}
                  </td>
                  <td className="px-4 py-3">{d.type}</td>
                  <td className="px-4 py-3">{d.dateDebut}</td>
                  <td className="px-4 py-3">
                    {d.dateFin && new Date(d.dateFin).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3">{d.nombreJours}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        d.statut === "Approuvée"
                          ? "bg-green-100 text-green-800"
                          : d.statut === "Refusée"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {d.statut || "En attente"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <h2 className="text-lg font-semibold text-green-800">
                Nouvelle demande
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agent
                </label>
                <SelecteurAgent
                  agents={agents}
                  loadingAgents={loadingAgents}
                  value={form.agent_id}
                  onSelect={selectAgent}
                />

                {agentSelectionne && (
                  <div className="text-xs text-gray-500 mt-2 bg-gray-50 rounded-lg p-3 grid grid-cols-2 gap-1">
                    <span>Matricule : {agentSelectionne.matricule || "—"}</span>
                    <span>Corps : {agentSelectionne.corps || "—"}</span>
                    <span>Service : {agentSelectionne.service || "—"}</span>
                    <span>
                      Localisation : {agentSelectionne.commune || "—"},{" "}
                      {agentSelectionne.district || "—"}
                    </span>
                  </div>
                )}

                {soldeAgent !== null && form.type === "Congé annuel" && (
                  <p className="text-xs text-gray-500 mt-1">
                    Solde de congé annuel disponible : {soldeAgent} j
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type de demande
                </label>
                <select
                  className={inputBase}
                  value={form.type}
                  onChange={(e) => selectType(e.target.value)}
                >
                  {TYPE_CATEGORIES.map((cat) => (
                    <optgroup key={cat.key} label={cat.label}>
                      {cat.types.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.value}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>

                {typeConfig && (
                  <p className="flex items-start gap-2 text-xs text-gray-500 mt-2 bg-gray-50 rounded-lg p-3">
                    <FaInfoCircle className="mt-0.5 shrink-0" />
                    <span>
                      <strong>{typeConfig.categorieLabel}</strong> — {typeConfig.note}
                    </span>
                  </p>
                )}
              </div>

              {form.type === "Congé annuel cumulé" && (
                <label className="flex items-center gap-2 text-sm bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <input
                    type="checkbox"
                    checked={form.optionCumule}
                    onChange={(e) => toggleCumuleSansPermission(e.target.checked)}
                  />
                  Aucune permission d'absence prise pendant les six années — 2
                  mois 20 j. Sinon : 2 mois.
                </label>
              )}

              {form.type === "Congé pour éducation" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Domaine
                  </label>
                  <select
                    className={inputBase}
                    value={form.domaineEducation}
                    onChange={(e) =>
                      updateForm({ domaineEducation: e.target.value })
                    }
                  >
                    <option value="social">Social</option>
                    <option value="civique">Civique</option>
                    <option value="syndical">Syndical</option>
                  </select>
                </div>
              )}

              {form.type === "Congé de cure thermale" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Station thermale
                  </label>
                  <input
                    type="text"
                    className={inputBase}
                    placeholder="Station thermale classée désignée par le Conseil de Santé"
                    value={form.lieuCure}
                    onChange={(e) => updateForm({ lieuCure: e.target.value })}
                  />
                </div>
              )}

              {form.type === "Autorisation d'absence ordinaire" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Événement familial
                  </label>
                  <select
                    className={inputBase}
                    value={form.evenementFamilial}
                    onChange={(e) =>
                      updateForm({ evenementFamilial: e.target.value })
                    }
                  >
                    <option value="naissance">Naissance d'un enfant</option>
                    <option value="mariage">Mariage de l'agent ou de son enfant</option>
                    <option value="deces">Décès du conjoint, père, mère ou d'un enfant</option>
                    <option value="maladie_grave">
                      Maladie grave du conjoint, père, mère ou d'un enfant
                    </option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de début
                  </label>
                  <input
                    type="date"
                    className={inputBase}
                    value={form.dateDebut}
                    onChange={(e) => updateForm({ dateDebut: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre de jours
                    {typeConfig?.dureeMax && (
                      <span className="text-gray-400 font-normal">
                        {" "}
                        (max. {typeConfig.dureeMax} {typeConfig.unite || "j"})
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    className={inputBase}
                    value={form.nombreJours}
                    disabled={
                      !!typeConfig?.dureeFixe || form.type === "Congé annuel cumulé"
                    }
                    onChange={(e) =>
                      updateForm({ nombreJours: e.target.value })
                    }
                  />
                </div>
              </div>

              {dateFin && (
                <p className="flex items-center gap-2 text-xs text-gray-500">
                  <FaInfoCircle /> Date de retour prévue :{" "}
                  {dateFin.toLocaleDateString("fr-FR")}
                </p>
              )}

              {depasseSoldeAnnuel && (
                <p className="text-xs text-red-600">
                  La durée demandée dépasse le solde disponible ({soldeAgent}{" "}
                  j).
                </p>
              )}

              {depasseDureeMax && (
                <p className="text-xs text-red-600">
                  La durée demandée dépasse le maximum prévu (
                  {typeConfig.dureeMax} {typeConfig.unite || "j"}).
                </p>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motif / justificatif
                </label>
                <textarea
                  className={inputBase}
                  rows={2}
                  value={form.motif}
                  onChange={(e) => updateForm({ motif: e.target.value })}
                />
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.notifierDirecteur}
                  onChange={(e) =>
                    updateForm({ notifierDirecteur: e.target.checked })
                  }
                />
                Notifier le directeur pour approbation
              </label>

              {saveError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                  {saveError}
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={requestClose}
                disabled={saving}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white disabled:opacity-50"
              >
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4">
            <p className="text-sm text-gray-700">
              Des modifications non enregistrées seront perdues. Confirmer la
              fermeture ?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmClose(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                Continuer la saisie
              </button>
              <button
                onClick={confirmClose}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white"
              >
                Fermer sans enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}