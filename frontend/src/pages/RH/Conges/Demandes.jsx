import { useState, useEffect, useMemo } from "react";
import {
  FaCalendarPlus,
  FaPlus,
  FaTimes,
  FaInfoCircle,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import SelecteurAgent from "../components/SelecteurAgent";
import AgentCell from "../components/AgentCell";
import api from "../../../lib/api";
import { enrichir, formatDate } from "../../../lib/congesTable";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const thBase =
  "text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 whitespace-nowrap";

const TYPE_CATEGORIES = [
  {
    key: "conges",
    label: "Congés",
    types: [
      { value: "Congé annuel", note: "2,5 j par mois de service, soit 30 j par an. La première fraction de 15 j est obligatoire et continue." },
      { value: "Congé annuel cumulé", note: "Après six années de report de la deuxième fraction : 2 mois si des permissions d'absence ont été prises pendant ces six ans, ou 2 mois 20 j si aucune permission n'a été prise.", champsSupp: "cumulOption" },
      { value: "Congé pour formation", note: "Octroyé après avis favorable du ministre employeur. Non cumulable avec un autre congé." },
      { value: "Congé pour éducation", note: "Domaines social, civique ou syndical. Non cumulable avec un autre congé.", champsSupp: "domaineEducation" },
      { value: "Congé de maladie", dureeMax: 30, unite: "j (renouvelable, maximum 3 mois par 12 mois glissants)", note: "Sur billet d'hôpital ou certificat médical. Avis du Conseil de Santé obligatoire au-delà d'un mois." },
      { value: "Congé de cure thermale", dureeMax: 60, unite: "j (maximum 2 mois)", note: "Sur avis du Conseil de Santé. Suspensif, non cumulable avec un autre congé.", champsSupp: "lieuCure" },
      { value: "Congé de longue durée", dureeMax: 1825, unite: "j (périodes de 6 mois, maximum 5 ans, 8 ans si imputable au service)", note: "Tuberculose, maladie mentale, affection cancéreuse, poliomyélite ou lèpre, sur avis du Conseil de Santé. Non cumulable." },
      { value: "Congé de maternité", dureeFixe: 90, note: "3 mois à solde entière. Non cumulable avec un autre congé." },
      { value: "Congé de paternité", dureeFixe: 15, note: "15 jours à compter de la date d'accouchement. Non cumulable avec un autre congé." },
    ],
  },
  {
    key: "permissions",
    label: "Permissions d'absence",
    types: [
      { value: "Permission d'absence", dureeMax: 20, unite: "j (cumul maximum sur six années consécutives)", note: "Réservée aux agents ayant opté pour le régime du congé annuel cumulé. N'est pas un droit : soumise aux nécessités de service." },
    ],
  },
  {
    key: "autorisations",
    label: "Autorisations d'absence",
    types: [
      { value: "Autorisation d'absence ordinaire", dureeMax: 3, unite: "j (au-delà : imputée sur le congé annuel)", note: "Naissance, mariage de l'agent ou de son enfant, décès ou maladie grave du conjoint, du père, de la mère ou d'un enfant.", champsSupp: "evenementFamilial" },
      { value: "Autorisation d'absence spéciale (hospitalisation)", note: "Hospitalisation du conjoint ou d'un enfant à charge. Solde entière." },
      { value: "Autorisation d'absence spéciale (candidature électorale)", dureeMax: 20, unite: "j maximum pendant la campagne électorale", note: "Agent candidat à une élection politique, dans l'impossibilité d'assurer ses fonctions." },
      { value: "Autorisation d'absence spéciale (mandat syndical)", note: "Représentant mandaté d'une organisation syndicale, pour la durée du congrès ou de la réunion, délai de route non compris." },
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

  const [search, setSearch] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [filtreType, setFiltreType] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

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
    updateForm({ optionCumule: checked, nombreJours: checked ? 80 : 60 });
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
    form.type === "Congé annuel" && soldeAgent !== null && Number(form.nombreJours) > soldeAgent;

  const depasseDureeMax = typeConfig?.dureeMax && Number(form.nombreJours) > typeConfig.dureeMax;

  async function handleSave() {
    if (!form.agent_id || !form.dateDebut || !form.nombreJours) {
      setSaveError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (depasseSoldeAnnuel) {
      setSaveError(`Le solde disponible (${soldeAgent} j) est inférieur à la durée demandée.`);
      return;
    }
    if (depasseDureeMax) {
      setSaveError(`La durée dépasse le maximum prévu pour ce type d'absence (${typeConfig.dureeMax} ${typeConfig.unite || "j"}).`);
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      const res = await api.post("/conges/demandes", buildPayload(form, typeConfig?.categorie, dateFin));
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

  // Ajoute année, droit de départ, date de fin et jours restants à chaque demande
  const demandesEnrichies = useMemo(() => enrichir(demandes), [demandes]);

  const filtres = useMemo(() => {
    return demandesEnrichies.filter((d) => {
      const term = search.toLowerCase();
      const matchSearch = `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""} ${d.agent?.matricule ?? ""} ${d.agent?.cin ?? ""}`
        .toLowerCase()
        .includes(term);
      const matchStatut = !filtreStatut || (d.statut || "En attente") === filtreStatut;
      const matchType = !filtreType || d.type === filtreType;
      return matchSearch && matchStatut && matchType;
    });
  }, [demandesEnrichies, search, filtreStatut, filtreType]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreStatut, filtreType]);

  const resetFilters = () => {
    setSearch("");
    setFiltreStatut("");
    setFiltreType("");
  };

  const exportExcel = () => {
    const rows = filtres.map((d) => ({
      "Nom complet": `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""}`.trim(),
      "IM / CIN": d.agent?.matricule ?? d.agent?.im ?? d.agent?.cin ?? "",
      Poste: d.agent?.poste ?? d.agent?.fonction ?? "",
      Catégorie: d._categorie,
      Type: d.type || "",
      Année: d._annee ?? "",
      "Nombre de jours": d._droit ?? "",
      "Jours pris": d.nombreJours || "",
      Début: formatDate(d._debut),
      Fin: formatDate(d._fin),
      "Jours restants": d._restants ?? "",
      Statut: d.statut || "En attente",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Demandes");
    XLSX.writeFile(wb, `demandes_conges_${Date.now()}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaCalendarPlus className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Demandes de congé, permission et autorisation d'absence
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011 — dépôt et suivi des demandes
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchDemandes} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
              <button onClick={openModal} className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors">
                <FaPlus className="w-3.5 h-3.5" /> Nouvelle demande
              </button>
            </div>
          </div>
        </div>

        {loadError && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20 text-xs font-medium">
            <FaTimes className="w-3.5 h-3.5" /> {loadError}
          </div>
        )}

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input className={`${inputBase} pl-9`} placeholder="Rechercher un agent (nom, IM, CIN)..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputBase} lg:w-48 appearance-none`} value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="En attente">En attente</option>
              <option value="Approuvée">Approuvée</option>
              <option value="Refusée">Refusée</option>
            </select>
            <select className={`${inputBase} lg:w-64 appearance-none`} value={filtreType} onChange={(e) => setFiltreType(e.target.value)}>
              <option value="">Tous les types</option>
              {TYPE_CATEGORIES.map((cat) => (
                <optgroup key={cat.key} label={cat.label}>
                  {cat.types.map((t) => (
                    <option key={t.value} value={t.value}>{t.value}</option>
                  ))}
                </optgroup>
              ))}
            </select>
            {(search || filtreStatut || filtreType) && (
              <button onClick={resetFilters} className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium">
                <FaUndo className="w-3.5 h-3.5" /> Réinitialiser
              </button>
            )}
          </div>
        </div>

        {/* TABLEAU */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
            {loading ? (
              <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
            ) : (
              <>
                <span className="text-gray-500 dark:text-gray-400">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> demande(s)
                </span>
                <span className="text-gray-500 dark:text-gray-400">
                  Page <span className="font-semibold text-gray-700 dark:text-gray-300">{page}</span> / {totalPages || 1}
                </span>
              </>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className={thBase}>Agent</th>
                  <th className={thBase}>Catégorie</th>
                  <th className={thBase}>Année</th>
                  <th className={thBase}>Nb de jours</th>
                  <th className={thBase}>Jours pris</th>
                  <th className={thBase}>Début</th>
                  <th className={thBase}>Fin</th>
                  <th className={thBase}>Jours restants</th>
                  <th className={thBase}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={9} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucune demande enregistrée
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => (
                    <tr key={d.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3">
                        <AgentCell agent={d.agent} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-700 dark:text-gray-300">{d.type}</div>
                        <div className="text-[11px] text-gray-400 dark:text-gray-500">{d._categorie}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{d._annee ?? "—"}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{d._droit ?? "—"}</td>
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{d.nombreJours}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap">{formatDate(d._debut)}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap">{formatDate(d._fin)}</td>
                      <td className={`px-4 py-3 font-medium ${d._restants != null && d._restants < 0 ? "text-red-600 dark:text-red-400" : "text-gray-600 dark:text-gray-400"}`}>
                        {d._restants ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${
                          d.statut === "Approuvée"
                            ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : d.statut === "Refusée"
                            ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"
                            : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }`}>
                          {d.statut || "En attente"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && totalPages > 1 && (
            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                ← Précédent
              </button>
              <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Suivant →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MODAL Nouvelle demande */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FaCalendarPlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Nouvelle demande</h2>
              </div>
              <button onClick={requestClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Agent</label>
                <SelecteurAgent agents={agents} loadingAgents={loadingAgents} value={form.agent_id} onSelect={selectAgent} />
                {agentSelectionne && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 grid grid-cols-2 gap-1">
                    <span>Matricule : {agentSelectionne.matricule || "—"}</span>
                    <span>Corps : {agentSelectionne.corps || "—"}</span>
                    <span>Service : {agentSelectionne.service || "—"}</span>
                    <span>Localisation : {agentSelectionne.commune || "—"}, {agentSelectionne.district || "—"}</span>
                  </div>
                )}
                {soldeAgent !== null && form.type === "Congé annuel" && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Solde de congé annuel disponible : {soldeAgent} j
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Type de demande</label>
                <select className={`${inputBase} appearance-none`} value={form.type} onChange={(e) => selectType(e.target.value)}>
                  {TYPE_CATEGORIES.map((cat) => (
                    <optgroup key={cat.key} label={cat.label}>
                      {cat.types.map((t) => (
                        <option key={t.value} value={t.value}>{t.value}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {typeConfig && (
                  <p className="flex items-start gap-2 text-xs text-gray-500 dark:text-gray-400 mt-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
                    <FaInfoCircle className="mt-0.5 shrink-0 w-3.5 h-3.5" />
                    <span><strong>{typeConfig.categorieLabel}</strong> — {typeConfig.note}</span>
                  </p>
                )}
              </div>

              {form.type === "Congé annuel cumulé" && (
                <label className="flex items-center gap-2 text-sm bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-lg p-3 text-gray-700 dark:text-gray-300">
                  <input type="checkbox" checked={form.optionCumule} onChange={(e) => toggleCumuleSansPermission(e.target.checked)} className="accent-emerald-600" />
                  Aucune permission d'absence prise pendant les six années — 2 mois 20 j. Sinon : 2 mois.
                </label>
              )}

              {form.type === "Congé pour éducation" && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Domaine</label>
                  <select className={`${inputBase} appearance-none`} value={form.domaineEducation} onChange={(e) => updateForm({ domaineEducation: e.target.value })}>
                    <option value="social">Social</option>
                    <option value="civique">Civique</option>
                    <option value="syndical">Syndical</option>
                  </select>
                </div>
              )}

              {form.type === "Congé de cure thermale" && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Station thermale</label>
                  <input type="text" className={inputBase} placeholder="Station thermale classée désignée par le Conseil de Santé" value={form.lieuCure} onChange={(e) => updateForm({ lieuCure: e.target.value })} />
                </div>
              )}

              {form.type === "Autorisation d'absence ordinaire" && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Événement familial</label>
                  <select className={`${inputBase} appearance-none`} value={form.evenementFamilial} onChange={(e) => updateForm({ evenementFamilial: e.target.value })}>
                    <option value="naissance">Naissance d'un enfant</option>
                    <option value="mariage">Mariage de l'agent ou de son enfant</option>
                    <option value="deces">Décès du conjoint, père, mère ou d'un enfant</option>
                    <option value="maladie_grave">Maladie grave du conjoint, père, mère ou d'un enfant</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date de début</label>
                  <input type="date" className={inputBase} value={form.dateDebut} onChange={(e) => updateForm({ dateDebut: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Nombre de jours
                    {typeConfig?.dureeMax && (
                      <span className="text-gray-400 dark:text-gray-500 font-normal"> (max. {typeConfig.dureeMax} {typeConfig.unite || "j"})</span>
                    )}
                  </label>
                  <input type="number" className={inputBase} value={form.nombreJours} disabled={!!typeConfig?.dureeFixe || form.type === "Congé annuel cumulé"} onChange={(e) => updateForm({ nombreJours: e.target.value })} />
                </div>
              </div>

              {dateFin && (
                <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <FaInfoCircle className="w-3.5 h-3.5" /> Date de retour prévue : {dateFin.toLocaleDateString("fr-FR")}
                </p>
              )}

              {depasseSoldeAnnuel && (
                <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-3">
                  La durée demandée dépasse le solde disponible ({soldeAgent} j).
                </p>
              )}

              {depasseDureeMax && (
                <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-3">
                  La durée demandée dépasse le maximum prévu ({typeConfig.dureeMax} {typeConfig.unite || "j"}).
                </p>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Motif / justificatif</label>
                <textarea className={inputBase} rows={2} value={form.motif} onChange={(e) => updateForm({ motif: e.target.value })} />
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <input type="checkbox" checked={form.notifierDirecteur} onChange={(e) => updateForm({ notifierDirecteur: e.target.checked })} className="accent-emerald-600" />
                Notifier le directeur pour approbation
              </label>

              {saveError && (
                <p className="flex items-center gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-3">
                  <FaTimes className="w-3 h-3 shrink-0" /> {saveError}
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
              <button onClick={requestClose} disabled={saving} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50">
                Annuler
              </button>
              <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {saving ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Enregistrement...
                  </>
                ) : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-700 dark:text-gray-300">Des modifications non enregistrées seront perdues. Confirmer la fermeture ?</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowConfirmClose(false)} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Continuer la saisie
              </button>
              <button onClick={confirmClose} className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors">
                Fermer sans enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}