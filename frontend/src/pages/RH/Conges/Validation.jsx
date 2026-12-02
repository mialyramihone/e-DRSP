import { useState, useEffect, useMemo } from "react";
import {
  FaUserCheck,
  FaCheck,
  FaTimes,
  FaEye,
  FaExclamationTriangle,
  FaInfoCircle,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import AgentCell from "../components/AgentCell";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const thBase =
  "text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 whitespace-nowrap";

const REFERENCES_LEGALES = {
  "Congé annuel": "Art. 4, 6 et 7 — droit inviolable, sous réserve du solde disponible",
  "Congé de maladie": "Art. 16 et 18 — plafond de 3 mois / 12 mois, avis du Conseil de Santé si > 1 mois",
  "Congé de maternité": "Art. 31 — 3 mois, non cumulable",
  "Congé de paternité": "Art. 32 — 15 jours, non cumulable",
  "Autorisation d'absence spéciale (hospitalisation)": "Art. 39-40 — autorisation spéciale, justificatif requis",
  "Congé pour éducation": "Art. 12-13 — non cumulable avec les autres congés",
};

function calculerDateFin(dateDebut, jours) {
  if (!dateDebut || !jours) return null;
  const d = new Date(dateDebut);
  d.setDate(d.getDate() + Number(jours) - 1);
  return d;
}

function calculerDateReprise(dateFin) {
  if (!dateFin) return null;
  const d = new Date(dateFin);
  d.setDate(d.getDate() + 1);
  return d;
}

function dateFinDe(d) {
  return d.dateFin ? new Date(d.dateFin) : calculerDateFin(d.dateDebut, d.nombreJours);
}

const fmt = (date) => (date ? date.toLocaleDateString("fr-FR") : "—");

function getAlertes(d) {
  const alertes = [];
  if (d.type === "Congé de maladie") {
    if (Number(d.nombreJours) > 90) {
      alertes.push(
        "Dépassement du plafond légal de 3 mois sur 12 mois consécutifs (art. 16). Orientation à envisager vers un congé de longue durée, une mise en disponibilité, ou la retraite pour inaptitude."
      );
    } else if (Number(d.nombreJours) > 30) {
      alertes.push(
        "Congé de maladie supérieur à un mois : l'avis préalable du Conseil de Santé est obligatoire avant concession (art. 18, dernier alinéa)."
      );
    }
  }
  if (
    d.type === "Autorisation d'absence spéciale (hospitalisation)" &&
    Number(d.nombreJours) > 3
  ) {
    alertes.push(
      "Durée supérieure à 3 jours : au-delà, une autorisation d'absence ordinaire est intégralement décomptée du congé annuel (art. 40, al. 2). Vérifier que ce cas relève bien de l'hospitalisation spéciale (art. 39)."
    );
  }
  return alertes;
}

export default function Validation() {
  const { user } = useAuth();
  const currentAgentId = user?.agent_id ?? user?.agent?.id ?? null;

  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [search, setSearch] = useState("");
  const [filtreType, setFiltreType] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState(null);
  const [soldeSelected, setSoldeSelected] = useState(null);
  const [motifRefus, setMotifRefus] = useState("");
  const [processing, setProcessing] = useState(false);
  const [erreurMotif, setErreurMotif] = useState("");
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    fetchDemandesEnAttente();
  }, []);

  async function fetchDemandesEnAttente() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.get("/conges/demandes", { params: { statut: "En attente" } });
      const json = res.data;
      setDemandes(Array.isArray(json) ? json : json.data ?? []);
    } catch (e) {
      console.error("Erreur de chargement", e);
      setLoadError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchSolde(agentId) {
    try {
      const res = await api.get(`/conges/solde/${agentId}`);
      setSoldeSelected(res.data.reliquat);
    } catch (e) {
      console.error("Erreur de chargement du solde", e);
      setSoldeSelected(null);
    }
  }

  function openDetail(d) {
    setSelected(d);
    setMode("detail");
    setMotifRefus("");
    setErreurMotif("");
    setActionError(null);
    setSoldeSelected(null);
    if (d.type === "Congé annuel" && d.agent?.id) {
      fetchSolde(d.agent.id);
    }
  }

  function askApprove(d) {
    openDetail(d);
    setMode("approve");
  }

  function closeModal() {
    if (processing) return;
    setSelected(null);
    setMode(null);
    setMotifRefus("");
    setErreurMotif("");
    setActionError(null);
  }

  async function confirmerApprobation() {
    if (!selected) return;
    setProcessing(true);
    setActionError(null);
    try {
      await traiter(selected.id, "Approuvée");
      closeModal();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setProcessing(false);
    }
  }

  async function confirmerRefus() {
    if (!motifRefus.trim()) {
      setErreurMotif("Le rejet d'une demande de congé doit être justifié par écrit (art. 7, al. 2).");
      return;
    }
    if (!selected) return;
    setProcessing(true);
    setActionError(null);
    try {
      await traiter(selected.id, "Refusée", motifRefus.trim());
      closeModal();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setProcessing(false);
    }
  }

  async function traiter(id, statut, motifRefusTexte) {
    if (!currentAgentId) {
      throw new Error("Impossible d'identifier l'agent connecté (traite_par_id manquant).");
    }
    try {
      await api.patch(`/conges/demandes/${id}/valider`, {
        statut,
        motif_refus: motifRefusTexte ?? null,
        traite_par_id: currentAgentId,
      });
      setDemandes((prev) => prev.filter((d) => d.id !== id));
    } catch (e) {
      throw new Error(e.response?.data?.message || "Une erreur est survenue.");
    }
  }

  const dateFinSelected = selected ? dateFinDe(selected) : null;
  const dateRepriseSelected = calculerDateReprise(dateFinSelected);
  const depasseSoldeSelected =
    selected?.type === "Congé annuel" &&
    soldeSelected !== null &&
    Number(selected.nombreJours) > soldeSelected;
  const alertesSelected = selected ? getAlertes(selected) : [];

  const typesDisponibles = useMemo(
    () => [...new Set(demandes.map((d) => d.type).filter(Boolean))].sort(),
    [demandes]
  );

  const filtres = useMemo(() => {
    return demandes.filter((d) => {
      const term = search.toLowerCase();
      const matchSearch = `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""} ${d.agent?.matricule ?? ""} ${d.agent?.cin ?? ""}`
        .toLowerCase()
        .includes(term);
      const matchType = !filtreType || d.type === filtreType;
      return matchSearch && matchType;
    });
  }, [demandes, search, filtreType]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreType]);

  const resetFilters = () => {
    setSearch("");
    setFiltreType("");
  };

  const exportExcel = () => {
    const rows = filtres.map((d) => ({
      "Nom complet": `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""}`.trim(),
      "IM / CIN": d.agent?.matricule ?? d.agent?.im ?? d.agent?.cin ?? "",
      Poste: d.agent?.poste ?? d.agent?.fonction ?? "",
      Type: d.type || "",
      Début: d.dateDebut || "",
      Fin: fmt(dateFinDe(d)),
      "Jours pris": d.nombreJours || "",
      Motif: d.motif || "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ValidationConges");
    XLSX.writeFile(wb, `validation_conges_${Date.now()}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaUserCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Validation des congés
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Demandes en attente d'approbation par le directeur — Décret n°2004-812
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchDemandesEnAttente} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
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
            <select className={`${inputBase} lg:w-64 appearance-none`} value={filtreType} onChange={(e) => setFiltreType(e.target.value)}>
              <option value="">Tous les types</option>
              {typesDisponibles.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {(search || filtreType) && (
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
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> demande(s) en attente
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
                  <th className={thBase}>Type</th>
                  <th className={thBase}>Début</th>
                  <th className={thBase}>Fin</th>
                  <th className={thBase}>Jours pris</th>
                  <th className={thBase}>Motif</th>
                  <th className={`${thBase} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={7} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucune demande en attente
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => {
                    const alertes = getAlertes(d);
                    return (
                      <tr key={d.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3">
                          <AgentCell agent={d.agent} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            {d.type}
                            {alertes.length > 0 && (
                              <FaExclamationTriangle
                                className="w-3.5 h-3.5 text-amber-500 shrink-0"
                                title={alertes.join(" ")}
                              />
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap">{d.dateDebut}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap">{fmt(dateFinDe(d))}</td>
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{d.nombreJours}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400 max-w-xs truncate" title={d.motif}>{d.motif}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => openDetail(d)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs font-medium transition-colors">
                              <FaEye className="w-3 h-3" /> Détails
                            </button>
                            <button onClick={() => askApprove(d)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors">
                              <FaCheck className="w-3 h-3" /> Approuver
                            </button>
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

      {/* MODAL */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-lg max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <FaUserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {mode === "refuse"
                      ? "Refuser la demande"
                      : mode === "approve"
                      ? "Approuver la demande"
                      : "Détail de la demande"}
                  </h2>
                  {REFERENCES_LEGALES[selected.type] && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {REFERENCES_LEGALES[selected.type]}
                    </p>
                  )}
                </div>
              </div>
              <button onClick={closeModal} disabled={processing} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                <AgentCell agent={selected.agent} />
              </div>

              <div className="grid grid-cols-2 gap-y-2 text-sm bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                <span className="text-gray-500 dark:text-gray-400">Type</span>
                <span className="text-gray-900 dark:text-gray-100">{selected.type}</span>
                <span className="text-gray-500 dark:text-gray-400">Date de début</span>
                <span className="text-gray-900 dark:text-gray-100">{selected.dateDebut}</span>
                <span className="text-gray-500 dark:text-gray-400">Jours pris</span>
                <span className="text-gray-900 dark:text-gray-100">{selected.nombreJours}</span>
                <span className="text-gray-500 dark:text-gray-400">Date de fin</span>
                <span className="text-gray-900 dark:text-gray-100">{fmt(dateFinSelected)}</span>
                <span className="text-gray-500 dark:text-gray-400">Reprise de service</span>
                <span className="text-gray-900 dark:text-gray-100">{fmt(dateRepriseSelected)}</span>
                {selected.type === "Congé annuel" && (
                  <>
                    <span className="text-gray-500 dark:text-gray-400">Solde disponible</span>
                    <span className="text-gray-900 dark:text-gray-100">
                      {soldeSelected !== null ? `${soldeSelected} j` : "…"}
                    </span>
                  </>
                )}
              </div>

              {selected.motif && (
                <div>
                  <p className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Motif / justificatif</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-lg p-3">
                    {selected.motif}
                  </p>
                </div>
              )}

              {depasseSoldeSelected && (
                <p className="flex items-start gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-3">
                  <FaExclamationTriangle className="mt-0.5 shrink-0 w-3.5 h-3.5" />
                  La durée demandée dépasse le solde disponible ({soldeSelected} j). Un refus pour ce motif doit être justifié par écrit (art. 7, al. 2).
                </p>
              )}

              {alertesSelected.map((a, i) => (
                <p key={i} className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg p-3">
                  <FaExclamationTriangle className="mt-0.5 shrink-0 w-3.5 h-3.5" />
                  {a}
                </p>
              ))}

              {mode === "refuse" && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Motif du refus <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    className={`${inputBase} focus:ring-red-500`}
                    rows={3}
                    placeholder="Ex. : nécessités de service, solde insuffisant..."
                    value={motifRefus}
                    onChange={(e) => {
                      setMotifRefus(e.target.value);
                      if (erreurMotif) setErreurMotif("");
                    }}
                  />
                  <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                    <FaInfoCircle className="w-3 h-3" /> Obligatoire — art. 7, al. 2 du décret n°2004-812.
                  </p>
                  {erreurMotif && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{erreurMotif}</p>}
                </div>
              )}

              {actionError && (
                <p className="flex items-center gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-3">
                  <FaTimes className="w-3 h-3 shrink-0" /> {actionError}
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
              <button onClick={closeModal} disabled={processing} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50">
                Annuler
              </button>
              {mode === "detail" && (
                <>
                  <button onClick={() => setMode("refuse")} className="px-4 py-2 rounded-lg border border-red-200 dark:border-red-500/30 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                    Refuser
                  </button>
                  <button onClick={() => setMode("approve")} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors">
                    Approuver
                  </button>
                </>
              )}
              {mode === "approve" && (
                <button onClick={confirmerApprobation} disabled={processing} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {processing ? "Traitement..." : "Confirmer l'approbation"}
                </button>
              )}
              {mode === "refuse" && (
                <button onClick={confirmerRefus} disabled={processing} className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {processing ? "Traitement..." : "Confirmer le refus"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}