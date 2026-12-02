import { useState, useEffect, useMemo } from "react";
import {
  FaFolderOpen,
  FaSearch,
  FaUndo,
  FaFileExcel,
  FaSyncAlt,
  FaEye,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaSpinner,
  FaPrint,
  FaTimes,
  FaArrowRight,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import DossierChecklist from "../../../components/DossierChecklist";
import {
  STATUTS,
  statutTone,
  getPieces,
  completude,
  ancienneteDossier,
} from "./constants/integration";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

function StatCard({ label, value, icon: Icon, tone }) {
  const tones = {
    gray: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
    amber: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400",
    blue: "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400",
    green: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    red: "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400",
  };
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
      <div className={`inline-flex p-2 rounded-lg ${tones[tone]} mb-2`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
      <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
    </div>
  );
}

function ListeDatee({ titre, items = [] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">{titre}</p>
      <ul className="space-y-1">
        {items.map((it, i) => (
          <li key={i} className="text-xs text-gray-600 dark:text-gray-400">
            {it.date ? new Date(it.date).toLocaleDateString("fr-FR") : "—"} — {it.info || "—"}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DossierDetail({ dossier, onClose, onSavePieces }) {
  const [pieces, setPieces] = useState(dossier.pieces || {});
  const [saving, setSaving] = useState(false);
  const editable = dossier.statut !== "Validé" && dossier.statut !== "Rejeté";
  const changed = JSON.stringify(pieces) !== JSON.stringify(dossier.pieces || {});
  const anc = ancienneteDossier(dossier);

  const rows = [
    ["Nom et prénoms", `${dossier.nom} ${dossier.prenom}`],
    ["CIN", dossier.cin],
    ["Date de naissance", dossier.dateNaissance],
    ["Poste actuel", dossier.posteActuel],
    ["Département employeur", dossier.departementEmployeur],
    ["Date d'engagement (ECD)", dossier.dateEngagement],
    ["Référence du contrat", dossier.referenceEngagement],
    ["Ancienneté", anc ? `${anc} ans` : ""],
    ["Poste budgétaire", dossier.posteBudgetaireDisponible ? "Disponible" : "Indisponible"],
    ["Référence poste", dossier.referencePoste],
    ["Justification", dossier.justificationBesoin],
    ["Statut", dossier.statut || "Déclaré"],
  ];

  async function save() {
    setSaving(true);
    await onSavePieces(dossier.id, pieces);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-800 flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Détail du dossier</h2>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <FaTimes className="w-3 h-3" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          <div className="space-y-3">
            {rows.map(
              ([label, value], i) =>
                value && (
                  <div key={i} className="flex justify-between gap-4 text-sm">
                    <span className="text-gray-500 dark:text-gray-400 shrink-0">{label}</span>
                    <span className="text-gray-800 dark:text-gray-200 text-right">{value}</span>
                  </div>
                )
            )}
          </div>

          <ListeDatee titre="Avenants" items={dossier.avenants} />
          <ListeDatee titre="Renouvellements" items={dossier.renouvellements} />

          <DossierChecklist
            items={getPieces(dossier)}
            value={pieces}
            onChange={setPieces}
            readOnly={!editable}
          />
        </div>

        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <FaPrint className="w-3 h-3" /> Imprimer
          </button>
          {editable && changed && (
            <button onClick={save} disabled={saving} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors">
              {saving ? "Enregistrement…" : "Enregistrer les pièces"}
            </button>
          )}
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Dossiers({ onTraiter }) {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [filtreDepartement, setFiltreDepartement] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("recent");
  const [viewing, setViewing] = useState(null);
  const perPage = 15;

  useEffect(() => {
    fetchDossiers();
  }, []);

  async function fetchDossiers() {
    setLoading(true);
    try {
      const { data } = await api.get("/integration/candidats");
      setDossiers(data);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatut(id, statut) {
    try {
      const { data: updated } = await api.patch(`/integration/candidats/${id}`, { statut });
      setDossiers((prev) => prev.map((d) => (d.id === id ? updated : d)));
    } catch (e) {
      console.error("Erreur de mise à jour", e);
      alert(e.response?.data?.message || "Erreur de mise à jour");
    }
  }

  async function savePieces(id, pieces) {
    try {
      const { data: updated } = await api.patch(`/integration/candidats/${id}`, { pieces });
      setDossiers((prev) => prev.map((d) => (d.id === id ? updated : d)));
      setViewing(updated);
    } catch (e) {
      console.error("Erreur de mise à jour", e);
      alert(e.response?.data?.message || "Erreur de mise à jour");
    }
  }

  const departements = useMemo(
    () => [...new Set(dossiers.map((d) => d.departementEmployeur).filter(Boolean))].sort(),
    [dossiers]
  );

  const stats = useMemo(
    () => ({
      total: dossiers.length,
      declares: dossiers.filter((d) => !d.statut || d.statut === "Déclaré").length,
      instruction: dossiers.filter((d) => d.statut === "En instruction").length,
      valides: dossiers.filter((d) => d.statut === "Validé").length,
      rejetes: dossiers.filter((d) => d.statut === "Rejeté").length,
    }),
    [dossiers]
  );

  const filtres = useMemo(() => {
    let result = dossiers.filter((d) => {
      const matchSearch = `${d.nom ?? ""} ${d.prenom ?? ""} ${d.cin ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchStatut =
        !filtreStatut || d.statut === filtreStatut || (!d.statut && filtreStatut === "Déclaré");
      const matchDep = !filtreDepartement || d.departementEmployeur === filtreDepartement;
      return matchSearch && matchStatut && matchDep;
    });

    if (sortBy === "nom") {
      result = [...result].sort((a, b) => `${a.nom} ${a.prenom}`.localeCompare(`${b.nom} ${b.prenom}`));
    } else if (sortBy === "ancien") {
      result = [...result].reverse();
    }
    return result;
  }, [dossiers, search, filtreStatut, filtreDepartement, sortBy]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreStatut, filtreDepartement, sortBy]);

  const resetFilters = () => {
    setSearch("");
    setFiltreStatut("");
    setFiltreDepartement("");
    setSortBy("recent");
  };

  const activeFilterCount = [filtreStatut, filtreDepartement].filter(Boolean).length;

  const exportExcel = () => {
    const rows = filtres.map((d) => {
      const comp = completude(d);
      return {
        Nom: d.nom || "",
        Prénom: d.prenom || "",
        CIN: d.cin || "",
        Département: d.departementEmployeur || "",
        "Poste actuel": d.posteActuel || "",
        "Date d'engagement": d.dateEngagement || "",
        "Ancienneté (années)": ancienneteDossier(d) || "",
        Avenants: d.avenants?.length || 0,
        Renouvellements: d.renouvellements?.length || 0,
        "Poste budgétaire": d.posteBudgetaireDisponible ? "Disponible" : "Indisponible",
        "Pièces obligatoires": `${comp.fournies}/${comp.total}`,
        Statut: d.statut || "Déclaré",
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Dossiers");
    XLSX.writeFile(wb, `dossiers_integration_${Date.now()}.xlsx`);
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaFolderOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Dossiers d'intégration
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Instruction des dossiers déclarés et vérification des pièces (art. 18)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchDossiers} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2">
                <div className="w-7 h-7 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="h-6 w-12 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="h-3 w-20 rounded-md bg-gray-100 dark:bg-gray-800 animate-pulse" />
              </div>
            ))
          ) : (
            <>
              <StatCard label="Total" value={stats.total} icon={FaFolderOpen} tone="gray" />
              <StatCard label="Déclarés" value={stats.declares} icon={FaClock} tone="amber" />
              <StatCard label="En instruction" value={stats.instruction} icon={FaSpinner} tone="blue" />
              <StatCard label="Validés" value={stats.valides} icon={FaCheckCircle} tone="green" />
              <StatCard label="Rejetés" value={stats.rejetes} icon={FaTimesCircle} tone="red" />
            </>
          )}
        </div>

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input className={`${inputBase} pl-9`} placeholder="Rechercher un agent..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputBase} lg:w-48 appearance-none`} value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
              <option value="">Tous les statuts</option>
              {STATUTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className={`${inputBase} lg:w-48 appearance-none`} value={filtreDepartement} onChange={(e) => setFiltreDepartement(e.target.value)}>
              <option value="">Tous les départements</option>
              {departements.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className={`${inputBase} lg:w-44 appearance-none`} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="recent">Plus récents</option>
              <option value="ancien">Plus anciens</option>
              <option value="nom">Nom (A→Z)</option>
            </select>
            {activeFilterCount > 0 && (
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
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> dossier(s)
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
                  {["Agent", "CIN", "Département", "Ancienneté", "Poste budgétaire", "Dossier", "Statut"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{h}</th>
                  ))}
                  <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={8} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucun dossier trouvé
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => {
                    const comp = completude(d);
                    const anc = ancienneteDossier(d);
                    const statut = d.statut || "Déclaré";
                    return (
                      <tr key={d.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900 dark:text-gray-100">{d.nom} {d.prenom}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{d.posteActuel || "—"}</p>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400">{d.cin || "—"}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{d.departementEmployeur || "—"}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{anc ? `${anc} ans` : "—"}</td>
                        <td className="px-4 py-3">
                          {d.posteBudgetaireDisponible ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">Disponible</span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400">Indisponible</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium ${comp.complet ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                            {comp.fournies}/{comp.total}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${statutTone(statut)}`}>
                            {statut}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end items-center gap-3">
                            <button onClick={() => setViewing(d)} className="text-gray-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 transition-colors" title="Voir / compléter les pièces">
                              <FaEye className="w-3.5 h-3.5" />
                            </button>
                            {statut === "Déclaré" && (
                              <button onClick={() => updateStatut(d.id, "En instruction")} className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-medium">
                                Instruire
                              </button>
                            )}
                            {statut === "En instruction" && (
                              <button onClick={() => onTraiter?.(d)} className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-medium">
                                Traiter <FaArrowRight className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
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

      {viewing && (
        <DossierDetail
          key={viewing.id}
          dossier={viewing}
          onClose={() => setViewing(null)}
          onSavePieces={savePieces}
        />
      )}
    </div>
  );
}