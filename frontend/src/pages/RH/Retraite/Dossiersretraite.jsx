import { useState, useEffect, useMemo } from "react";
import {
  FaFileContract,
  FaPlus,
  FaTimes,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import ComboboxAgent from "../../../components/ComboboxAgent";
import api from "../../../lib/api";
import { useLocation, useNavigate } from "react-router-dom";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const emptyForm = {
  agent: null,
  typeDossier: "limite_age",
  situation: "retraite",
  dateDemande: "",
  anneesServiceEffectif: "",
  motif: "",
  pieces: [],
};

const statutTone = (s) =>
  s === "Admis"
    ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
    : s === "Rejeté"
    ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"
    : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400";

const PIECES_COMMUNES = [
  { id: "cin", label: "Copie de la CIN" },
  { id: "acte_naissance", label: "Acte de naissance" },
  { id: "etat_services", label: "État de services" },
  { id: "dernier_bulletin", label: "Dernier bulletin de solde" },
];

export const TYPES_DOSSIER = [
  {
    valeur: "limite_age",
    label: "Retraite pour limite d'âge",
    description: "Agent ayant atteint la limite d'âge (60 ans)",
    pieces: [
      ...PIECES_COMMUNES,
      { id: "dernier_arrete", label: "Dernier arrêté de situation administrative" },
      { id: "attestation_cessation", label: "Attestation de cessation de service" },
    ],
  },
  {
    valeur: "anticipee",
    label: "Retraite anticipée",
    description: "Sur demande : ancienneté (25 ans), proportionnelle (15 ans) ou 45-55 ans",
    minAnnees: 15,
    pieces: [
      ...PIECES_COMMUNES,
      { id: "demande", label: "Demande de mise à la retraite de l'agent" },
      { id: "dernier_arrete", label: "Dernier arrêté de situation administrative" },
    ],
  },
  {
    valeur: "office_sante",
    label: "Retraite d'office pour raison de santé",
    description: "Inaptitude définitive constatée médicalement",
    pieces: [
      ...PIECES_COMMUNES,
      { id: "certificat_medical", label: "Certificat médical d'inaptitude" },
      { id: "avis_commission", label: "Avis de la commission médicale" },
      { id: "dernier_arrete", label: "Dernier arrêté de situation administrative" },
    ],
  },
  {
    valeur: "releve_services",
    label: "Relevé de services (retraités ou décédés)",
    description: "Établissement du relevé pour un agent retraité ou décédé",
    avecSituation: true,
    pieces: [
      { id: "cin", label: "Copie de la CIN (agent ou ayant droit)" },
      { id: "acte_naissance", label: "Acte de naissance" },
      { id: "etat_services", label: "État de services" },
      { id: "arrete_retraite", label: "Arrêté de mise à la retraite (si retraité)" },
      { id: "acte_deces", label: "Acte de décès (si décédé)" },
      { id: "pieces_ayant_droit", label: "Pièces justificatives de l'ayant droit (si décédé)" },
    ],
  },
];

export const getType = (valeur) =>
  TYPES_DOSSIER.find((t) => t.valeur === valeur);

export default function DossiersRetraite() {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [filtreType, setFiltreType] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [page, setPage] = useState(1);

  const perPage = 15;

  const location = useLocation();
  const navigate = useNavigate();

  async function fetchDossiers() {
    setLoading(true);

    try {
      const res = await api.get("/retraite/dossiers");
      const data = res.data.data ?? res.data;

      setDossiers(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Erreur de chargement des dossiers :", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDossiers();
  }, []);

  useEffect(() => {
    const d = location.state?.demarrer;

    if (!d) return;

    setForm({
      ...emptyForm,
      agent: d.agent,
      typeDossier: d.typeDossier,
      dateDemande: new Date().toISOString().slice(0, 10),
      anneesServiceEffectif:
        d.agent?.anneesServiceEffectif ?? "",
    });

    setDirty(false);
    setShowModal(true);

    navigate(location.pathname + location.search, {
      replace: true,
      state: null,
    });
  }, [location.key]);

  function updateForm(patch) {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
  }

  function openModal() {
    setForm(emptyForm);
    setDirty(false);
    setShowModal(true);
  }

  function requestClose() {
    if (dirty) {
      setShowConfirmClose(true);
    } else {
      setShowModal(false);
    }
  }

  function confirmClose() {
    setShowConfirmClose(false);
    setShowModal(false);
    setForm(emptyForm);
    setDirty(false);
  }

  function togglePiece(id) {
    updateForm({
      pieces: form.pieces.includes(id)
        ? form.pieces.filter((p) => p !== id)
        : [...form.pieces, id],
    });
  }

  const typeActuel = getType(form.typeDossier);

  const conditionNonRespectee =
    typeActuel?.minAnnees &&
    form.anneesServiceEffectif !== "" &&
    Number(form.anneesServiceEffectif) < typeActuel.minAnnees;

  async function handleSave() {
    if (!form.agent || !form.dateDemande) {
      alert("Veuillez sélectionner un agent et une date de demande.");
      return;
    }

    if (conditionNonRespectee) {
      alert(
        `Il faut au moins ${typeActuel.minAnnees} ans de services effectifs pour ce type de dossier.`
      );
      return;
    }

    try {
      const { data } = await api.post("/retraite/dossiers", {
        ...form,
        agent_id: form.agent?.id,
      });

      const created = data.data ?? data;

      setDossiers((prev) => [created, ...prev]);

      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement :", e);

      alert(
        e.response?.data?.message ||
          "Erreur lors de l'enregistrement du dossier."
      );
    }
  }

  const filtres = useMemo(() => {
    return dossiers.filter((d) => {
      const term = search.toLowerCase();

      const matchSearch =
        `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""}`
          .toLowerCase()
          .includes(term);

      const matchType =
        !filtreType || d.typeDossier === filtreType;

      const matchStatut =
        !filtreStatut ||
        (d.statut || "En instruction") === filtreStatut;

      return matchSearch && matchType && matchStatut;
    });
  }, [dossiers, search, filtreType, filtreStatut]);

  const totalPages = Math.ceil(filtres.length / perPage);

  const paginated = filtres.slice(
    (page - 1) * perPage,
    page * perPage
  );

  useEffect(() => {
    setPage(1);
  }, [search, filtreType, filtreStatut]);

  const resetFilters = () => {
    setSearch("");
    setFiltreType("");
    setFiltreStatut("");
  };

  const exportExcel = () => {
    const rows = filtres.map((d) => {
      const t = getType(d.typeDossier);

      return {
        Nom: d.agent?.nom || "",
        Prénom: d.agent?.prenom || "",
        Type: t?.label || d.typeDossier,
        "Date demande": d.dateDemande || "",
        "Années service": d.anneesServiceEffectif || "",
        "Pièces fournies": `${d.pieces?.length ?? 0}/${t?.pieces.length ?? 0}`,
        Statut: d.statut || "En instruction",
      };
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      wb,
      ws,
      "DossiersRetraite"
    );

    XLSX.writeFile(
      wb,
      `dossiers_retraite_${Date.now()}.xlsx`
    );
  };

  const thClass =
    "text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400";

  const btnGhost =
    "px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaFileContract className="w-5 h-5 text-white" />
              </div>

              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Dossiers de retraite
                </h1>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Fin de carrière — limite d'âge, retraite anticipée, retraite d'office pour santé, relevés de services
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">

              <button
                onClick={fetchDossiers}
                disabled={loading}
                title="Actualiser"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                <FaSyncAlt
                  className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
                />
              </button>

              <button
                onClick={exportExcel}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50"
              >
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>

              <button
                onClick={openModal}
                className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <FaPlus className="w-3.5 h-3.5" />
                Nouveau dossier
              </button>

            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">

            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />

              <input
                className={`${inputBase} pl-9`}
                placeholder="Rechercher un agent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className={`${inputBase} lg:w-80 appearance-none`}
              value={filtreType}
              onChange={(e) => setFiltreType(e.target.value)}
            >
              <option value="">Tous les types</option>

              {TYPES_DOSSIER.map((t) => (
                <option key={t.valeur} value={t.valeur}>
                  {t.label}
                </option>
              ))}
            </select>

            <select
              className={`${inputBase} lg:w-52 appearance-none`}
              value={filtreStatut}
              onChange={(e) => setFiltreStatut(e.target.value)}
            >
              <option value="">Tous les statuts</option>
              <option value="En instruction">En instruction</option>
              <option value="Admis">Admis</option>
              <option value="Rejeté">Rejeté</option>
            </select>

            {(search || filtreType || filtreStatut) && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
              >
                <FaUndo className="w-3.5 h-3.5" />
                Réinitialiser
              </button>
            )}

          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">

          <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">

            {loading ? (
              <span className="text-gray-400 dark:text-gray-500">
                Chargement…
              </span>
            ) : (
              <>
                <span className="text-gray-500 dark:text-gray-400">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {filtres.length}
                  </span>{" "}
                  dossier(s)
                </span>

                <span className="text-gray-500 dark:text-gray-400">
                  Page{" "}
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    {page}
                  </span>{" "}
                  / {totalPages || 1}
                </span>
              </>
            )}

          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">

              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className={thClass}>Agent</th>
                  <th className={thClass}>Type de dossier</th>
                  <th className={thClass}>Date demande</th>
                  <th className={thClass}>Ancienneté</th>
                  <th className={thClass}>Pièces</th>
                  <th className={thClass}>Statut</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={6} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500"
                    >
                      Aucun dossier de retraite enregistré
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => {
                    const t = getType(d.typeDossier);
                    const fournies = d.pieces?.length ?? 0;
                    const total = t?.pieces.length ?? 0;
                    const complet = total > 0 && fournies >= total;

                    return (
                      <tr
                        key={d.id}
                        className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                          {d.agent?.nom} {d.agent?.prenom}
                        </td>

                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                          {t?.label || d.typeDossier}

                          {d.typeDossier === "releve_services" && d.situation && (
                            <span className="block text-xs text-gray-400">
                              {d.situation === "decede" ? "Décédé" : "Retraité"}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                          {d.dateDemande}
                        </td>

                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                          {d.anneesServiceEffectif
                            ? `${d.anneesServiceEffectif} ans`
                            : "—"}
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide ${
                              complet
                                ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
                            }`}
                          >
                            {fournies}/{total}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${statutTone(d.statut)}`}
                          >
                            {d.statut || "En instruction"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}

              </tbody>
            </table>
          </div>

          {!loading && totalPages > 1 && (
            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">

              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ← Précédent
              </button>

              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Suivant →
              </button>

            </div>
          )}

        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">

          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">

            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FaFileContract className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>

                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Nouveau dossier de retraite
                </h2>
              </div>

              <button
                onClick={requestClose}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <FaTimes className="w-3 h-3" />
              </button>

            </div>

            <div className="overflow-y-auto p-6 space-y-4">

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Agent
                </label>

                <ComboboxAgent
                  onSelect={(agent) => updateForm({ agent })}
                  value={form.agent}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Type de dossier
                </label>

                <select
                  className={`${inputBase} appearance-none`}
                  value={form.typeDossier}
                  onChange={(e) =>
                    updateForm({
                      typeDossier: e.target.value,
                      pieces: [],
                    })
                  }
                >
                  {TYPES_DOSSIER.map((t) => (
                    <option key={t.valeur} value={t.valeur}>
                      {t.label}
                    </option>
                  ))}
                </select>

                {typeActuel?.description && (
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1.5">
                    {typeActuel.description}
                  </p>
                )}
              </div>

              {typeActuel?.avecSituation && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Situation de l'agent
                  </label>

                  <select
                    className={`${inputBase} appearance-none`}
                    value={form.situation}
                    onChange={(e) =>
                      updateForm({ situation: e.target.value })
                    }
                  >
                    <option value="retraite">Retraité</option>
                    <option value="decede">Décédé</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Date de la demande
                  </label>

                  <input
                    type="date"
                    className={inputBase}
                    value={form.dateDemande}
                    onChange={(e) =>
                      updateForm({ dateDemande: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Années de services effectifs
                  </label>

                  <input
                    type="number"
                    min="0"
                    className={inputBase}
                    value={form.anneesServiceEffectif}
                    onChange={(e) =>
                      updateForm({
                        anneesServiceEffectif: e.target.value,
                      })
                    }
                  />
                </div>

              </div>

              {conditionNonRespectee && (
                <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-3">
                  Minimum requis pour ce type de dossier :{" "}
                  {typeActuel.minAnnees} ans de services effectifs.
                </p>
              )}

              <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 p-4 space-y-2">

                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Pièces à fournir (
                  {form.pieces.length}/{typeActuel?.pieces.length ?? 0})
                </p>

                {typeActuel?.pieces.map((p) => (
                  <label
                    key={p.id}
                    className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
                  >
                    <input
                      type="checkbox"
                      className="accent-emerald-600"
                      checked={form.pieces.includes(p.id)}
                      onChange={() => togglePiece(p.id)}
                    />

                    {p.label}
                  </label>
                ))}

                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Coche les pièces déjà reçues. Le dossier peut être enregistré incomplet et complété ensuite.
                </p>

              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Motif / observations
                </label>

                <textarea
                  className={inputBase}
                  rows={2}
                  value={form.motif}
                  onChange={(e) =>
                    updateForm({ motif: e.target.value })
                  }
                />
              </div>

            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">

              <button
                onClick={requestClose}
                className={btnGhost}
              >
                Annuler
              </button>

              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
              >
                Enregistrer
              </button>

            </div>

          </div>
        </div>
      )}

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4">

          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4 border border-gray-200 dark:border-gray-800">

            <p className="text-sm text-gray-700 dark:text-gray-300">
              Des modifications non enregistrées seront perdues.
              Confirmer la fermeture ?
            </p>

            <div className="flex justify-end gap-3">

              <button
                onClick={() => setShowConfirmClose(false)}
                className={btnGhost}
              >
                Continuer la saisie
              </button>

              <button
                onClick={confirmClose}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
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