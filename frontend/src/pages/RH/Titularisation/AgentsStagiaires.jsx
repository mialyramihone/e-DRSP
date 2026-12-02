import { useState, useEffect, useMemo } from "react";
import {
  FaUserClock,
  FaPlus,
  FaTimes,
  FaExclamationTriangle,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
  FaCheckCircle,
  FaClock,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import ComboboxAgent from "../../../components/ComboboxAgent";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const DUREE_STAGE_MOIS = 12;

const emptyForm = {
  agent: null,
  dateDebutStage: "",
  superieurHierarchique: "",
  origineRecrutement: "concours_direct",
  nombreRedoublements: 0,
};

function dateFinStage(dateDebut, nbRedoublements) {
  if (!dateDebut) return null;
  const d = new Date(dateDebut);
  d.setMonth(d.getMonth() + DUREE_STAGE_MOIS * (1 + nbRedoublements));
  return d;
}

const statutTone = (statut) => {
  switch (statut) {
    case "Titularisé":
      return "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "Licencié":
      return "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400";
    default:
      return "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400";
  }
};

function StatCard({ label, value, icon: Icon, tone }) {
  const tones = {
    gray: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
    amber: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400",
    green: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    red: "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400",
  };
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
      <div className={`inline-flex p-2 rounded-lg ${tones[tone]} mb-2`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
      <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mt-0.5">
        {label}
      </p>
    </div>
  );
}

export default function AgentsStagiaires() {
  const [stagiaires, setStagiaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [filtreOrigine, setFiltreOrigine] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    fetchStagiaires();
  }, []);

  async function fetchStagiaires() {
    setLoading(true);
    try {
      const { data } = await api.get("/titularisation/stagiaires");
      setStagiaires(data);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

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
    dirty ? setShowConfirmClose(true) : setShowModal(false);
  }

  function confirmClose() {
    setShowConfirmClose(false);
    setShowModal(false);
    setForm(emptyForm);
    setDirty(false);
  }

  async function handleSave() {
    if (!form.agent || !form.dateDebutStage || !form.superieurHierarchique) return;
    try {
      const { data: created } = await api.post("/titularisation/stagiaires", form);
      setStagiaires((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
      alert(e.response?.data?.message || "Erreur d'enregistrement");
    }
  }

  const stats = useMemo(
    () => ({
      total: stagiaires.length,
      enStage: stagiaires.filter((s) => !s.statut || s.statut === "En stage").length,
      titularises: stagiaires.filter((s) => s.statut === "Titularisé").length,
      redoublants: stagiaires.filter((s) => s.nombreRedoublements > 0).length,
    }),
    [stagiaires]
  );

  const filtres = useMemo(() => {
    let result = stagiaires.filter((s) => {
      const term = search.toLowerCase();
      const matchSearch = `${s.agent?.nom || ""} ${s.agent?.prenom || ""}`
        .toLowerCase()
        .includes(term);
      const matchStatut = !filtreStatut || (s.statut || "En stage") === filtreStatut;
      const matchOrigine = !filtreOrigine || s.origineRecrutement === filtreOrigine;
      return matchSearch && matchStatut && matchOrigine;
    });

    if (sortBy === "nom") {
      result = [...result].sort((a, b) =>
        `${a.agent?.nom} ${a.agent?.prenom}`.localeCompare(`${b.agent?.nom} ${b.agent?.prenom}`)
      );
    } else if (sortBy === "echeance") {
      result = [...result].sort((a, b) => {
        const finA = dateFinStage(a.dateDebutStage, a.nombreRedoublements);
        const finB = dateFinStage(b.dateDebutStage, b.nombreRedoublements);
        return finA - finB;
      });
    }
    return result;
  }, [stagiaires, search, filtreStatut, filtreOrigine, sortBy]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreStatut, filtreOrigine, sortBy]);

  const resetFilters = () => {
    setSearch("");
    setFiltreStatut("");
    setFiltreOrigine("");
    setSortBy("recent");
  };

  const exportExcel = () => {
    const rows = filtres.map((s) => ({
      Nom: s.agent?.nom || "",
      Prénom: s.agent?.prenom || "",
      "Début stage": s.dateDebutStage || "",
      "Fin prévue":
        dateFinStage(s.dateDebutStage, s.nombreRedoublements)?.toLocaleDateString("fr-FR") || "",
      "Supérieur hiérarchique": s.superieurHierarchique || "",
      "Mode recrutement": s.origineRecrutement || "",
      Redoublements: s.nombreRedoublements || 0,
      Statut: s.statut || "En stage",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stagiaires");
    XLSX.writeFile(wb, `agents_stagiaires_${Date.now()}.xlsx`);
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaUserClock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Agents stagiaires
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 22 — stage probatoire d'un an
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchStagiaires}
                disabled={loading}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                title="Actualiser"
              >
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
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
                Nouveau stagiaire
              </button>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2">
                <div className="w-7 h-7 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="h-6 w-12 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="h-3 w-20 rounded-md bg-gray-100 dark:bg-gray-800 animate-pulse" />
              </div>
            ))
          ) : (
            <>
              <StatCard label="Total stagiaires" value={stats.total} icon={FaUserClock} tone="gray" />
              <StatCard label="En stage" value={stats.enStage} icon={FaClock} tone="amber" />
              <StatCard label="Titularisés" value={stats.titularises} icon={FaCheckCircle} tone="green" />
              <StatCard label="Redoublants" value={stats.redoublants} icon={FaExclamationTriangle} tone="red" />
            </>
          )}
        </div>

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input
                className={`${inputBase} pl-9`}
                placeholder="Rechercher un stagiaire..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className={`${inputBase} lg:w-48 appearance-none`}
              value={filtreStatut}
              onChange={(e) => setFiltreStatut(e.target.value)}
            >
              <option value="">Tous les statuts</option>
              <option value="En stage">En stage</option>
              <option value="Titularisé">Titularisé</option>
              <option value="Licencié">Licencié</option>
            </select>
            <select
              className={`${inputBase} lg:w-52 appearance-none`}
              value={filtreOrigine}
              onChange={(e) => setFiltreOrigine(e.target.value)}
            >
              <option value="">Tous les recrutements</option>
              <option value="concours_direct">Concours direct</option>
              <option value="concours_professionnel">Concours professionnel</option>
            </select>
            <select
              className={`${inputBase} lg:w-44 appearance-none`}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="recent">Plus récents</option>
              <option value="nom">Nom (A→Z)</option>
              <option value="echeance">Échéance proche</option>
            </select>
            {(search || filtreStatut || filtreOrigine) && (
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

        {/* TABLEAU */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
            {loading ? (
              <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
            ) : (
              <>
                <span className="text-gray-500 dark:text-gray-400">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> stagiaire(s)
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
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Agent</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Début de stage</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Fin prévue</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Supérieur hiérarchique</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Recrutement</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Redoublements</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Statut</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={7} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucun agent stagiaire enregistré
                    </td>
                  </tr>
                ) : (
                  paginated.map((s) => {
                    const fin = dateFinStage(s.dateDebutStage, s.nombreRedoublements);
                    const statut = s.statut || "En stage";
                    return (
                      <tr key={s.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                          {s.agent?.nom} {s.agent?.prenom}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.dateDebutStage}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                          {fin?.toLocaleDateString("fr-FR")}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.superieurHierarchique}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400 text-xs">
                          {s.origineRecrutement === "concours_professionnel"
                            ? "Concours professionnel"
                            : "Concours direct"}
                        </td>
                        <td className="px-4 py-3">
                          {s.nombreRedoublements > 0 ? (
                            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium text-xs">
                              <FaExclamationTriangle className="w-3 h-3" /> {s.nombreRedoublements}
                            </span>
                          ) : (
                            <span className="text-gray-400 dark:text-gray-500">0</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${statutTone(statut)}`}>
                            {statut}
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

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FaUserClock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Nouvel agent stagiaire
                </h2>
              </div>
              <button onClick={requestClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Agent</label>
                <ComboboxAgent
                  onSelect={(agent) => updateForm({ agent })}
                  value={form.agent}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Mode de recrutement
                </label>
                <select
                  className={`${inputBase} appearance-none`}
                  value={form.origineRecrutement}
                  onChange={(e) => updateForm({ origineRecrutement: e.target.value })}
                >
                  <option value="concours_direct">Concours direct</option>
                  <option value="concours_professionnel">Concours professionnel</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Date de début de stage
                </label>
                <input
                  type="date"
                  className={inputBase}
                  value={form.dateDebutStage}
                  onChange={(e) => updateForm({ dateDebutStage: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Supérieur hiérarchique direct
                </label>
                <input
                  className={inputBase}
                  value={form.superieurHierarchique}
                  onChange={(e) => updateForm({ superieurHierarchique: e.target.value })}
                />
              </div>

              {form.dateDebutStage && (
                <p className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-lg p-3">
                  Fin de stage prévue :{" "}
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    {dateFinStage(form.dateDebutStage, form.nombreRedoublements)?.toLocaleDateString("fr-FR")}
                  </span>{" "}
                  (durée fixée uniformément à un an, art. 22)
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={requestClose}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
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
              Des modifications non enregistrées seront perdues. Confirmer la fermeture ?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmClose(false)}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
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