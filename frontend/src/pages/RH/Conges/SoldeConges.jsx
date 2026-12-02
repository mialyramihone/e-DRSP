import { useState, useEffect, useMemo } from "react";
import {
  FaWallet,
  FaSearch,
  FaInfoCircle,
  FaChevronLeft,
  FaSyncAlt,
  FaFileExcel,
  FaUndo,
  FaTimes,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const thBase =
  "text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400";

const JOURS_PAR_MOIS = 2.5;

const MOIS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

function Badge({ alerte, children }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${
        alerte
          ? "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
          : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      }`}
    >
      {children}
    </span>
  );
}

export default function SoldeConges() {
  const [soldes, setSoldes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState("");
  const [filtreAlerte, setFiltreAlerte] = useState("");
  const [sortBy, setSortBy] = useState("nom");
  const [selectedId, setSelectedId] = useState(null);
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    fetchSoldes();
  }, []);

  async function fetchSoldes() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.get("/conges/soldes");
      setSoldes(res.data);
    } catch (e) {
      console.error("Erreur de chargement", e);
      setLoadError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  }

  const filtres = useMemo(() => {
    const result = soldes.filter((s) => {
      const term = search.toLowerCase();
      const matchSearch = `${s.agent?.nom ?? ""} ${s.agent?.prenom ?? ""}`
        .toLowerCase()
        .includes(term);
      let matchAlerte = true;
      if (filtreAlerte === "alerte") matchAlerte = s.reliquat > 30;
      else if (filtreAlerte === "normal") matchAlerte = s.reliquat <= 30;
      return matchSearch && matchAlerte;
    });

    if (sortBy === "nom")
      result.sort((a, b) =>
        `${a.agent?.nom} ${a.agent?.prenom}`.localeCompare(`${b.agent?.nom} ${b.agent?.prenom}`)
      );
    else if (sortBy === "reliquat_desc")
      result.sort((a, b) => (b.reliquat ?? 0) - (a.reliquat ?? 0));
    else if (sortBy === "reliquat_asc")
      result.sort((a, b) => (a.reliquat ?? 0) - (b.reliquat ?? 0));

    return result;
  }, [soldes, search, filtreAlerte, sortBy]);

  useEffect(() => setPage(1), [search, filtreAlerte, sortBy]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  const selected = useMemo(
    () => soldes.find((s) => s.agent?.id === selectedId) || null,
    [soldes, selectedId]
  );

  const moisCalendrier = useMemo(() => {
    if (!selected) return [];
    const moisServis = Math.min(Math.round(selected.moisServiceEffectif || 0), 12);
    const anneeCourante = new Date().getFullYear();
    let cumulAcquis = 0;

    return MOIS.map((label, idx) => {
      const estServi = idx < moisServis;
      if (estServi) cumulAcquis += JOURS_PAR_MOIS;
      return {
        label,
        annee: anneeCourante,
        estServi,
        estMoisCourant: idx === new Date().getMonth(),
        cumulAcquis: estServi ? cumulAcquis : null,
      };
    });
  }, [selected]);

  const resetFilters = () => {
    setSearch("");
    setFiltreAlerte("");
    setSortBy("nom");
  };

  const exportExcel = () => {
    const rows = filtres.map((s) => ({
      Nom: s.agent?.nom || "",
      Prénom: s.agent?.prenom || "",
      "Ancienneté (mois)": s.moisServiceEffectif || "",
      "Jours acquis": s.joursAcquis || "",
      "Jours pris": s.joursPris || "",
      Reliquat: s.reliquat || "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Soldes");
    XLSX.writeFile(wb, `soldes_conges_${Date.now()}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaWallet className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Solde des congés
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 64 — {JOURS_PAR_MOIS} jours / mois de service effectif, cumulable
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchSoldes} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
            </div>
          </div>
        </div>

        <p className="flex items-start gap-2 text-xs text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm">
          <FaInfoCircle className="mt-0.5 shrink-0 w-3.5 h-3.5" />
          <span>
            Si l'agent n'a pas pu jouir de son congé en raison des nécessités de service, une indemnité compensatrice de congé non pris lui est due avant sa cessation définitive de fonctions (art. 64 al. 4).
          </span>
        </p>

        {loadError && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20 text-xs font-medium">
            <FaTimes className="w-3.5 h-3.5" /> {loadError}
          </div>
        )}

        {!selected && (
          <>
            {/* FILTRES */}
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                  <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                  <input className={`${inputBase} pl-9`} placeholder="Rechercher un agent..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <select className={`${inputBase} lg:w-52 appearance-none`} value={filtreAlerte} onChange={(e) => setFiltreAlerte(e.target.value)}>
                  <option value="">Tous les soldes</option>
                  <option value="alerte">Alerte (&gt; 30 j)</option>
                  <option value="normal">Normal (≤ 30 j)</option>
                </select>
                <select className={`${inputBase} lg:w-52 appearance-none`} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="nom">Nom (A→Z)</option>
                  <option value="reliquat_desc">Reliquat décroissant</option>
                  <option value="reliquat_asc">Reliquat croissant</option>
                </select>
                {(search || filtreAlerte) && (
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
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> agent(s)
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
                      <th className={thBase}>Ancienneté</th>
                      <th className={thBase}>Acquis</th>
                      <th className={thBase}>Pris</th>
                      <th className={thBase}>Reliquat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <Skeleton variant="table-rows" rows={8} cols={5} />
                    ) : filtres.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                          Aucune donnée de solde disponible
                        </td>
                      </tr>
                    ) : (
                      paginated.map((s) => (
                        <tr
                          key={s.agent?.id}
                          onClick={() => setSelectedId(s.agent?.id)}
                          className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                        >
                          <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                            {s.agent?.nom} {s.agent?.prenom}
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.moisServiceEffectif} mois</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.joursAcquis?.toFixed(1)} j</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.joursPris?.toFixed(1)} j</td>
                          <td className="px-4 py-3">
                            <Badge alerte={s.reliquat > 30}>{s.reliquat?.toFixed(1)} j restants</Badge>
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
          </>
        )}

        {/* DÉTAIL AGENT */}
        {selected && (
          <div className="space-y-4">
            <button onClick={() => setSelectedId(null)} className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline">
              <FaChevronLeft className="w-3 h-3" /> Retour à la liste
            </button>

            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {selected.agent?.nom} {selected.agent?.prenom}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {selected.moisServiceEffectif} mois de service effectif
                </p>
              </div>
              <div className="flex gap-3 text-sm">
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg px-4 py-2.5 text-center">
                  <div className="text-gray-400 dark:text-gray-500 text-[11px] uppercase tracking-wider font-semibold">Acquis</div>
                  <div className="font-semibold text-gray-900 dark:text-gray-100 mt-0.5">{selected.joursAcquis?.toFixed(1)} j</div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg px-4 py-2.5 text-center">
                  <div className="text-gray-400 dark:text-gray-500 text-[11px] uppercase tracking-wider font-semibold">Pris</div>
                  <div className="font-semibold text-gray-900 dark:text-gray-100 mt-0.5">{selected.joursPris?.toFixed(1)} j</div>
                </div>
                <div className={`rounded-lg px-4 py-2.5 text-center ${selected.reliquat > 30 ? "bg-amber-50 dark:bg-amber-500/10" : "bg-emerald-50 dark:bg-emerald-500/10"}`}>
                  <div className="text-gray-500 dark:text-gray-400 text-[11px] uppercase tracking-wider font-semibold">Reliquat</div>
                  <div className={`font-semibold mt-0.5 ${selected.reliquat > 30 ? "text-amber-700 dark:text-amber-400" : "text-emerald-700 dark:text-emerald-400"}`}>
                    {selected.reliquat?.toFixed(1)} j
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Calendrier d'accumulation {new Date().getFullYear()}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {moisCalendrier.map((m) => (
                  <div
                    key={m.label}
                    className={`rounded-lg border p-3 text-sm ${
                      m.estMoisCourant
                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10"
                        : m.estServi
                        ? "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
                        : "border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50"
                    }`}
                  >
                    <div className={`font-medium ${m.estServi ? "text-gray-900 dark:text-gray-100" : "text-gray-300 dark:text-gray-600"}`}>
                      {m.label}
                    </div>
                    {m.estServi ? (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Cumul : {m.cumulAcquis.toFixed(1)} j
                      </div>
                    ) : (
                      <div className="text-xs mt-1 text-gray-300 dark:text-gray-600">Non servi</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}