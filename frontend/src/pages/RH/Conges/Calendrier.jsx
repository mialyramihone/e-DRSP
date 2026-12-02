import { useState, useEffect, useMemo } from "react";
import {
  FaRegCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const MOIS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];
const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const STATUT_STYLES = {
  "Approuvée": "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20",
  "En attente": "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20",
  "Refusée": "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20",
};

function parseDate(s) {
  if (!s) return null;
  const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function toKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatKey(key) {
  return parseDate(key).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

export default function Calendrier() {
  const today = new Date();
  const [annee, setAnnee] = useState(today.getFullYear());
  const [mois, setMois] = useState(today.getMonth());

  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [search, setSearch] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("Approuvée");
  const [filtreType, setFiltreType] = useState("");
  const [selectedKey, setSelectedKey] = useState(null);

  useEffect(() => {
    fetchDemandes();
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

  const evenements = useMemo(() => {
    return demandes
      .map((d) => {
        const debut = parseDate(d.dateDebut);
        if (!debut) return null;
        let fin = parseDate(d.dateFin);
        if (!fin) {
          fin = new Date(debut);
          fin.setDate(fin.getDate() + Math.max(1, Math.ceil(Number(d.nombreJours) || 1)) - 1);
        }
        return {
          id: d.id,
          nom: `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""}`.trim(),
          type: d.type,
          statut: d.statut || "En attente",
          nombreJours: d.nombreJours,
          debutKey: toKey(debut),
          finKey: toKey(fin),
        };
      })
      .filter(Boolean);
  }, [demandes]);

  const typesDisponibles = useMemo(
    () => [...new Set(evenements.map((e) => e.type).filter(Boolean))].sort(),
    [evenements]
  );

  const filtres = useMemo(() => {
    const term = search.toLowerCase();
    return evenements.filter((e) => {
      const matchSearch = e.nom.toLowerCase().includes(term);
      const matchStatut = !filtreStatut || e.statut === filtreStatut;
      const matchType = !filtreType || e.type === filtreType;
      return matchSearch && matchStatut && matchType;
    });
  }, [evenements, search, filtreStatut, filtreType]);

  const cellules = useMemo(() => {
    const premier = new Date(annee, mois, 1);
    const decalage = (premier.getDay() + 6) % 7;
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(annee, mois, 1 - decalage + i);
      const key = toKey(date);
      return {
        date,
        key,
        dansMois: date.getMonth() === mois,
        weekend: date.getDay() === 0 || date.getDay() === 6,
        estAujourdhui: key === toKey(today),
        events: filtres.filter((e) => e.debutKey <= key && e.finKey >= key),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annee, mois, filtres]);

  const evenementsDuMois = useMemo(() => {
    const debutMois = toKey(new Date(annee, mois, 1));
    const finMois = toKey(new Date(annee, mois + 1, 0));
    return filtres
      .filter((e) => e.debutKey <= finMois && e.finKey >= debutMois)
      .sort((a, b) => a.debutKey.localeCompare(b.debutKey));
  }, [filtres, annee, mois]);

  const evenementsDuJour = useMemo(
    () => (selectedKey ? filtres.filter((e) => e.debutKey <= selectedKey && e.finKey >= selectedKey) : []),
    [filtres, selectedKey]
  );

  function changerMois(delta) {
    const d = new Date(annee, mois + delta, 1);
    setAnnee(d.getFullYear());
    setMois(d.getMonth());
    setSelectedKey(null);
  }

  function aujourdhui() {
    setAnnee(today.getFullYear());
    setMois(today.getMonth());
    setSelectedKey(toKey(today));
  }

  const resetFilters = () => {
    setSearch("");
    setFiltreStatut("Approuvée");
    setFiltreType("");
  };

  const filtresModifies = search || filtreType || filtreStatut !== "Approuvée";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaRegCalendarAlt className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Calendrier des congés
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Vue mensuelle des congés, permissions et autorisations d'absence
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchDemandes} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={aujourdhui} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium">
                Aujourd'hui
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
              <input className={`${inputBase} pl-9`} placeholder="Rechercher un agent..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputBase} lg:w-48 appearance-none`} value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="Approuvée">Approuvée</option>
              <option value="En attente">En attente</option>
              <option value="Refusée">Refusée</option>
            </select>
            <select className={`${inputBase} lg:w-64 appearance-none`} value={filtreType} onChange={(e) => setFiltreType(e.target.value)}>
              <option value="">Tous les types</option>
              {typesDisponibles.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {filtresModifies && (
              <button onClick={resetFilters} className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium">
                <FaUndo className="w-3.5 h-3.5" /> Réinitialiser
              </button>
            )}
          </div>
        </div>

        {/* CALENDRIER */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={() => changerMois(-1)} className="w-8 h-8 rounded-lg flex items-center justify-center border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors" title="Mois précédent">
                <FaChevronLeft className="w-3 h-3" />
              </button>
              <button onClick={() => changerMois(1)} className="w-8 h-8 rounded-lg flex items-center justify-center border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors" title="Mois suivant">
                <FaChevronRight className="w-3 h-3" />
              </button>
            </div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {MOIS[mois]} {annee}
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{evenementsDuMois.length}</span> absence(s)
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-160">
              <div className="grid grid-cols-7 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                {JOURS.map((j) => (
                  <div key={j} className="px-2 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 text-center">
                    {j}
                  </div>
                ))}
              </div>

              <div className={`grid grid-cols-7 ${loading ? "opacity-50" : ""}`}>
                {cellules.map((c) => {
                  const selectionne = c.key === selectedKey;
                  return (
                    <button
                      key={c.key}
                      onClick={() => setSelectedKey(selectionne ? null : c.key)}
                      className={`min-h-24 p-1.5 text-left border-b border-r border-gray-100 dark:border-gray-800 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 ${
                        selectionne
                          ? "bg-emerald-50 dark:bg-emerald-500/10 ring-2 ring-inset ring-emerald-500"
                          : c.weekend
                          ? "bg-gray-50/60 dark:bg-gray-800/30"
                          : ""
                      }`}
                    >
                      <div className="flex justify-end mb-1">
                        <span
                          className={`text-xs w-6 h-6 flex items-center justify-center rounded-full ${
                            c.estAujourdhui
                              ? "bg-emerald-600 text-white font-semibold"
                              : c.dansMois
                              ? "text-gray-700 dark:text-gray-300"
                              : "text-gray-300 dark:text-gray-600"
                          }`}
                        >
                          {c.date.getDate()}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        {c.events.slice(0, 2).map((e) => (
                          <div key={e.id} className={`truncate text-[10px] font-medium px-1.5 py-0.5 rounded border ${STATUT_STYLES[e.statut] || STATUT_STYLES["En attente"]}`}>
                            {e.nom}
                          </div>
                        ))}
                        {c.events.length > 2 && (
                          <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 px-1">
                            +{c.events.length - 2} autre(s)
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* DÉTAIL DU JOUR */}
        {selectedKey && (
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-700 dark:text-gray-300 capitalize">{formatKey(selectedKey)}</span>
              <span className="text-gray-500 dark:text-gray-400">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{evenementsDuJour.length}</span> absent(s)
              </span>
            </div>
            {evenementsDuJour.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">Aucune absence ce jour</p>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                {evenementsDuJour.map((e) => (
                  <li key={e.id} className="px-4 py-3 flex items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">{e.nom}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {e.type} · {e.nombreJours} j · du {parseDate(e.debutKey).toLocaleDateString("fr-FR")} au {parseDate(e.finKey).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide border ${STATUT_STYLES[e.statut] || STATUT_STYLES["En attente"]}`}>
                      {e.statut}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* LÉGENDE */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
          {Object.keys(STATUT_STYLES).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded border ${STATUT_STYLES[s]}`} /> {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}