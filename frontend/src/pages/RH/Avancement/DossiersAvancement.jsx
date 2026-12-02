import { useState, useEffect, useMemo } from "react";
import {
  FaFolderOpen,
  FaPlus,
  FaTimes,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
  FaRobot,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import ComboboxAgent from "../../../components/ComboboxAgent";
import api from "../../../lib/api";
import {
  CLASSES,
  TYPES_DOSSIER,
  TYPES_BONIFICATION,
  getType,
  resumeDossier,
} from "./avancementConfig";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";
const labelClass = "block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5";
const btnGhost =
  "px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors";
const thClass =
  "text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400";

const emptyForm = {
  agent: null,
  typeDossier: "echelon",
  dateDemande: "",
  dateEffet: "",
  observations: "",
  pieces: [],
  nouvelEchelon: "",
  nouvelleClasse: "",
  ancienIndice: "",
  nouvelIndice: "",
  typeBonification: "service_militaire",
  dureeBonificationMois: "",
};

const statutTone = (s) =>
  s === "Appliqué"
    ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
    : s === "Rejeté"
    ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"
    : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400";

const piecesCompletes = (dossier) => {
  const t = getType(dossier.typeDossier);
  if (!t) return false;
  const fournies = dossier.pieces ?? [];
  return t.pieces.every((p) => fournies.includes(p.id));
};

export default function DossiersAvancement() {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [traiter, setTraiter] = useState(null);
  const [piecesTraitement, setPiecesTraitement] = useState([]);
  const [traitement, setTraitement] = useState({ dateEffet: "", referenceArrete: "", motifRejet: "" });

  const [search, setSearch] = useState("");
  const [filtreType, setFiltreType] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    fetchDossiers();
  }, []);

  async function fetchDossiers() {
    setLoading(true);
    try {
      const { data } = await api.get("/avancement/dossiers");
      setDossiers(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  /* ---------- Création ---------- */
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

  const typeActuel = getType(form.typeDossier);

  function togglePiece(id) {
    updateForm({
      pieces: form.pieces.includes(id) ? form.pieces.filter((p) => p !== id) : [...form.pieces, id],
    });
  }

  function validerFormulaire() {
    if (!form.agent || !form.dateDemande) return "Agent et date de la demande obligatoires.";
    if (form.typeDossier === "echelon" && !form.nouvelEchelon) return "Indique le nouvel échelon.";
    if (form.typeDossier === "classe" && !form.nouvelleClasse) return "Indique la nouvelle classe.";
    if (form.typeDossier === "reclassement" && !form.nouvelIndice) return "Indique le nouvel indice.";
    if (form.typeDossier === "rasm_bonification" && !form.dureeBonificationMois)
      return "Indique la durée de la bonification (en mois).";
    return null;
  }

  async function handleSave() {
    const erreur = validerFormulaire();
    if (erreur) {
      alert(erreur);
      return;
    }
    try {
      const { data: created } = await api.post("/avancement/dossiers", form);
      setDossiers((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
      alert(e.response?.data?.message || "Erreur d'enregistrement");
    }
  }

  /* ---------- Traitement ---------- */
  function ouvrirTraitement(d) {
    setTraiter(d);
    setPiecesTraitement(d.pieces ?? []);
    setTraitement({ dateEffet: d.dateEffet ?? "", referenceArrete: d.referenceArrete ?? "", motifRejet: "" });
  }

  function remplacerDossier(maj) {
    setDossiers((prev) => prev.map((d) => (d.id === maj.id ? maj : d)));
    setTraiter(maj);
  }

  async function enregistrerPieces() {
    try {
      const { data } = await api.patch(`/avancement/dossiers/${traiter.id}/pieces`, {
        pieces: piecesTraitement,
      });
      remplacerDossier(data);
    } catch (e) {
      alert(e.response?.data?.message || "Erreur d'enregistrement des pièces");
    }
  }

  async function appliquer() {
    if (!traitement.dateEffet) {
      alert("La date d'effet est obligatoire.");
      return;
    }
    try {
      const { data } = await api.patch(`/avancement/dossiers/${traiter.id}/appliquer`, {
        dateEffet: traitement.dateEffet,
        referenceArrete: traitement.referenceArrete,
      });
      setDossiers((prev) => prev.map((d) => (d.id === data.id ? data : d)));
      setTraiter(null);
    } catch (e) {
      alert(e.response?.data?.message || "Erreur lors de l'application");
    }
  }

  async function rejeter() {
    if (!traitement.motifRejet) {
      alert("Un motif de rejet doit être renseigné.");
      return;
    }
    try {
      const { data } = await api.patch(`/avancement/dossiers/${traiter.id}/rejeter`, {
        motifRejet: traitement.motifRejet,
      });
      setDossiers((prev) => prev.map((d) => (d.id === data.id ? data : d)));
      setTraiter(null);
    } catch (e) {
      alert(e.response?.data?.message || "Erreur lors du rejet");
    }
  }

  /* ---------- Liste ---------- */
  const filtres = useMemo(() => {
    return dossiers.filter((d) => {
      const term = search.toLowerCase();
      const matchSearch = `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""}`.toLowerCase().includes(term);
      const matchType = !filtreType || d.typeDossier === filtreType;
      const matchStatut = !filtreStatut || d.statut === filtreStatut;
      return matchSearch && matchType && matchStatut;
    });
  }, [dossiers, search, filtreType, filtreStatut]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreType, filtreStatut]);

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
        Détail: resumeDossier(d),
        "Date demande": d.dateDemande || "",
        "Date d'effet": d.dateEffet || "",
        "Réf. arrêté": d.referenceArrete || "",
        "Pièces fournies": `${d.pieces?.length ?? 0}/${t?.pieces.length ?? 0}`,
        Statut: d.statut,
        Automatique: d.automatique ? "Oui" : "Non",
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DossiersAvancement");
    XLSX.writeFile(wb, `dossiers_avancement_${Date.now()}.xlsx`);
  };

  const typeTraiter = traiter ? getType(traiter.typeDossier) : null;
  const enInstruction = traiter?.statut === "En instruction";
  const piecesOk = typeTraiter ? typeTraiter.pieces.every((p) => piecesTraitement.includes(p.id)) : false;
  const piecesModifiees =
    traiter && JSON.stringify([...piecesTraitement].sort()) !== JSON.stringify([...(traiter.pieces ?? [])].sort());

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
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
                  Dossiers d'avancement
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Échelon, classe, reclassement indiciaire ou majoration, rappel d'ancienneté (RASM) et bonifications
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
              <button onClick={openModal} className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors">
                <FaPlus className="w-3.5 h-3.5" /> Nouveau dossier
              </button>
            </div>
          </div>
        </div>

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input className={`${inputBase} pl-9`} placeholder="Rechercher un agent..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputBase} lg:w-80 appearance-none`} value={filtreType} onChange={(e) => setFiltreType(e.target.value)}>
              <option value="">Tous les types</option>
              {TYPES_DOSSIER.map((t) => <option key={t.valeur} value={t.valeur}>{t.label}</option>)}
            </select>
            <select className={`${inputBase} lg:w-48 appearance-none`} value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="En instruction">En instruction</option>
              <option value="Appliqué">Appliqué</option>
              <option value="Rejeté">Rejeté</option>
            </select>
            {(search || filtreType || filtreStatut) && (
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
                  <th className={thClass}>Agent</th>
                  <th className={thClass}>Type de dossier</th>
                  <th className={thClass}>Date d'effet</th>
                  <th className={thClass}>Pièces</th>
                  <th className={thClass}>Statut</th>
                  <th className={`${thClass} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={6} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucun dossier d'avancement enregistré
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => {
                    const t = getType(d.typeDossier);
                    const fournies = d.pieces?.length ?? 0;
                    const total = t?.pieces.length ?? 0;
                    const complet = piecesCompletes(d);
                    return (
                      <tr key={d.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{d.agent?.nom} {d.agent?.prenom}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                          {t?.label || d.typeDossier}
                          <span className="block text-xs text-gray-400">{resumeDossier(d)}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{d.dateEffet || "—"}</td>
                        <td className="px-4 py-3">
                          {d.automatique ? (
                            <span className="text-xs text-gray-400">—</span>
                          ) : (
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide ${
                              complet
                                ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
                            }`}>
                              {fournies}/{total}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${statutTone(d.statut)}`}>
                              {d.statut}
                            </span>
                            {d.automatique && (
                              <span title="Appliqué automatiquement" className="inline-flex items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400">
                                <FaRobot className="w-2.5 h-2.5" /> Auto
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => ouvrirTraitement(d)} className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-medium transition-colors">
                            {d.statut === "En instruction" ? "Traiter" : "Voir"}
                          </button>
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

      {/* MODAL CRÉATION */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FaFolderOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Nouveau dossier d'avancement</h2>
              </div>
              <button onClick={requestClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className={labelClass}>Agent</label>
                <ComboboxAgent onSelect={(agent) => updateForm({ agent })} value={form.agent} />
              </div>

              <div>
                <label className={labelClass}>Type de dossier</label>
                <select className={`${inputBase} appearance-none`} value={form.typeDossier} onChange={(e) => updateForm({ typeDossier: e.target.value, pieces: [] })}>
                  {TYPES_DOSSIER.map((t) => <option key={t.valeur} value={t.valeur}>{t.label}</option>)}
                </select>
                {typeActuel?.description && (
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1.5">{typeActuel.description}</p>
                )}
              </div>

              {form.typeDossier === "echelon" && (
                <div>
                  <label className={labelClass}>Nouvel échelon</label>
                  <input type="number" min="1" max="3" className={inputBase} value={form.nouvelEchelon} onChange={(e) => updateForm({ nouvelEchelon: e.target.value })} />
                </div>
              )}

              {form.typeDossier === "classe" && (
                <div>
                  <label className={labelClass}>Nouvelle classe</label>
                  <select className={`${inputBase} appearance-none`} value={form.nouvelleClasse} onChange={(e) => updateForm({ nouvelleClasse: e.target.value })}>
                    <option value="">-- Sélectionner --</option>
                    {CLASSES.map((c) => <option key={c.nom} value={c.nom}>{c.nom}</option>)}
                  </select>
                </div>
              )}

              {form.typeDossier === "reclassement" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Ancien indice</label>
                    <input type="number" className={inputBase} value={form.ancienIndice} onChange={(e) => updateForm({ ancienIndice: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelClass}>Nouvel indice (ou indice majoré)</label>
                    <input type="number" className={inputBase} value={form.nouvelIndice} onChange={(e) => updateForm({ nouvelIndice: e.target.value })} />
                  </div>
                </div>
              )}

              {form.typeDossier === "rasm_bonification" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Nature</label>
                    <select className={`${inputBase} appearance-none`} value={form.typeBonification} onChange={(e) => updateForm({ typeBonification: e.target.value })}>
                      {TYPES_BONIFICATION.map((b) => <option key={b.valeur} value={b.valeur}>{b.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Durée accordée (mois)</label>
                    <input type="number" min="1" className={inputBase} value={form.dureeBonificationMois} onChange={(e) => updateForm({ dureeBonificationMois: e.target.value })} />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Date de la demande</label>
                  <input type="date" className={inputBase} value={form.dateDemande} onChange={(e) => updateForm({ dateDemande: e.target.value })} />
                </div>
                <div>
                  <label className={labelClass}>Date d'effet prévue (facultatif)</label>
                  <input type="date" className={inputBase} value={form.dateEffet} onChange={(e) => updateForm({ dateEffet: e.target.value })} />
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 p-4 space-y-2">
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Pièces à fournir ({form.pieces.length}/{typeActuel?.pieces.length ?? 0})
                </p>
                {typeActuel?.pieces.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <input type="checkbox" className="accent-emerald-600" checked={form.pieces.includes(p.id)} onChange={() => togglePiece(p.id)} />
                    {p.label}
                  </label>
                ))}
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Coche les pièces déjà reçues. Le dossier peut être complété ensuite ; il ne pourra être appliqué que complet.
                </p>
              </div>

              <div>
                <label className={labelClass}>Observations</label>
                <textarea className={inputBase} rows={2} value={form.observations} onChange={(e) => updateForm({ observations: e.target.value })} />
              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
              <button onClick={requestClose} className={btnGhost}>Annuler</button>
              <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors">
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TRAITEMENT */}
      {traiter && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setTraiter(null)}>
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800" onClick={(e) => e.stopPropagation()}>
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {traiter.agent?.nom} {traiter.agent?.prenom}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {typeTraiter?.label} {resumeDossier(traiter) && `— ${resumeDossier(traiter)}`}
                </p>
              </div>
              <button onClick={() => setTraiter(null)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              {!traiter.automatique && (
                <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 p-4 space-y-2">
                  <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Pièces ({piecesTraitement.length}/{typeTraiter?.pieces.length ?? 0})
                  </p>
                  {typeTraiter?.pieces.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <input
                        type="checkbox"
                        className="accent-emerald-600"
                        disabled={!enInstruction}
                        checked={piecesTraitement.includes(p.id)}
                        onChange={() =>
                          setPiecesTraitement((prev) =>
                            prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                          )
                        }
                      />
                      {p.label}
                    </label>
                  ))}
                  {enInstruction && piecesModifiees && (
                    <button onClick={enregistrerPieces} className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline">
                      Enregistrer les pièces
                    </button>
                  )}
                </div>
              )}

              {traiter.observations && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Observations : </span>
                  {traiter.observations}
                </p>
              )}

              {enInstruction ? (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Date d'effet</label>
                      <input type="date" className={inputBase} value={traitement.dateEffet} onChange={(e) => setTraitement((t) => ({ ...t, dateEffet: e.target.value }))} />
                    </div>
                    <div>
                      <label className={labelClass}>Référence de l'arrêté</label>
                      <input className={inputBase} value={traitement.referenceArrete} onChange={(e) => setTraitement((t) => ({ ...t, referenceArrete: e.target.value }))} />
                    </div>
                  </div>
                  <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
                    <label className={labelClass}>Motif de rejet (si applicable)</label>
                    <textarea className={inputBase} rows={2} value={traitement.motifRejet} onChange={(e) => setTraitement((t) => ({ ...t, motifRejet: e.target.value }))} />
                  </div>
                  {!piecesOk && !traiter.automatique && (
                    <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg p-3">
                      Pièces manquantes : le dossier ne peut pas être appliqué tant qu'il n'est pas complet (enregistre les pièces après les avoir cochées).
                    </p>
                  )}
                </>
              ) : (
                <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                  <p>
                    Statut : <span className="font-medium">{traiter.statut}</span>
                    {traiter.automatique && " (appliqué automatiquement)"}
                  </p>
                  {traiter.dateEffet && <p>Date d'effet : {traiter.dateEffet}</p>}
                  {traiter.referenceArrete && <p>Arrêté : {traiter.referenceArrete}</p>}
                  {traiter.motifRejet && <p>Motif de rejet : {traiter.motifRejet}</p>}
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
              <button onClick={() => setTraiter(null)} className={btnGhost}>Fermer</button>
              {enInstruction && (
                <>
                  <button onClick={rejeter} className="px-4 py-2 rounded-lg border border-red-300 dark:border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 text-sm font-medium transition-colors">
                    Rejeter
                  </button>
                  <button
                    onClick={appliquer}
                    disabled={(!piecesOk && !traiter.automatique) || piecesModifiees}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
                  >
                    Appliquer l'avancement
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-700 dark:text-gray-300">Des modifications non enregistrées seront perdues. Confirmer la fermeture ?</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowConfirmClose(false)} className={btnGhost}>Continuer la saisie</button>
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