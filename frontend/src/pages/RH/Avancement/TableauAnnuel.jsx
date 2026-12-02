import { useState, useEffect, useMemo } from "react";
import {
  FaListOl,
  FaPlus,
  FaTimes,
  FaClock,
  FaBell,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import ComboboxAgent from "../../../components/ComboboxAgent";
import DocumentsChecklist from "../../../components/DocumentsChecklist";
import api from "../../../lib/api";

import {
  DOCUMENTS_REQUIS,
  getNotificationsClasse,
} from "../../../components/avancementNotifications";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const DUREE_ANCIENNETE_ANS = 3;

const emptyForm = {
  agent: null,
  classeActuelle: "",
  dateAncienneteEchelon: "",
  avisCAP: "",
  merite: "",
};

export default function TableauAnnuel() {
  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [eligibles, setEligibles] = useState([]);
  const [loadingEligibles, setLoadingEligibles] = useState(true);

  const [search, setSearch] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    (async () => {
      const insc = await fetchInscriptions();
      fetchEligibles(insc);
    })();
  }, []);

  async function fetchInscriptions() {
    setLoading(true);
    try {
      const { data } = await api.get("/avancement/tableau-annuel");
      setInscriptions(data);
      return data;
    } catch (e) {
      console.error("Erreur de chargement", e);
      return [];
    } finally {
      setLoading(false);
    }
  }

  async function fetchEligibles(liste = inscriptions) {
    setLoadingEligibles(true);
    try {
      const { data: agents } = await api.get("/avancement/eligibilite-classe");
      const idsInscrits = new Set(liste.map((i) => i.agent?.id));
      setEligibles(getNotificationsClasse(agents).filter((n) => !idsInscrits.has(n.agentId)));
    } catch (e) {
      console.error("Erreur de chargement des éligibilités", e);
      setEligibles([]);
    } finally {
      setLoadingEligibles(false);
    }
  }

  function updateForm(patch) {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
  }

  function openModal(prefill) {
    setForm(prefill ? { ...emptyForm, ...prefill } : emptyForm);
    setDirty(false);
    setShowModal(true);
  }

  function inscrireDepuisAlerte(notif) {
    openModal({
      agent: {
        id: notif.agentId,
        nom: notif.nom.split(" ")[0],
        prenom: notif.nom.split(" ").slice(1).join(" "),
      },
      classeActuelle: notif.agent?.classeActuelle ?? "",
      dateAncienneteEchelon: notif.agent?.dateAncienneteEchelon ?? "",
    });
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
    if (!form.agent || !form.classeActuelle || !form.dateAncienneteEchelon) return;
    try {
      const { data: created } = await api.post("/avancement/tableau-annuel", form);
      const maj = [created, ...inscriptions];
      setInscriptions(maj);
      confirmClose();
      fetchEligibles(maj);
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
      alert(e.response?.data?.message || "Erreur d'enregistrement");
    }
  }

  async function handleValiderAvis(id) {
    try {
      const { data: updated } = await api.patch(`/avancement/tableau-annuel/${id}/valider`);
      setInscriptions((prev) => prev.map((i) => (i.id === id ? updated : i)));
    } catch (e) {
      console.error("Erreur de validation", e);
      alert(e.response?.data?.message || "Erreur de validation");
    }
  }

  const filtres = useMemo(() => {
    return inscriptions.filter((i) => {
      const term = search.toLowerCase();
      const matchSearch = `${i.agent?.nom ?? ""} ${i.agent?.prenom ?? ""}`.toLowerCase().includes(term);
      const matchStatut = !filtreStatut || (i.statut || "Inscrit") === filtreStatut;
      return matchSearch && matchStatut;
    });
  }, [inscriptions, search, filtreStatut]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreStatut]);

  const resetFilters = () => {
    setSearch("");
    setFiltreStatut("");
  };

  const exportExcel = () => {
    const rows = filtres.map((i) => ({
      Nom: i.agent?.nom || "",
      Prénom: i.agent?.prenom || "",
      "Classe actuelle": i.classeActuelle || "",
      "Ancienneté échelon": i.dateAncienneteEchelon || "",
      "Avis CAP": i.avisCAP || "",
      Statut: i.statut || "Inscrit",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "TableauAnnuel");
    XLSX.writeFile(wb, `tableau_annuel_${Date.now()}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaListOl className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Tableau annuel d'avancement
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 48 — inscription au mérite après 3 ans d'ancienneté, avis CAP
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={async () => {
                  const insc = await fetchInscriptions();
                  fetchEligibles(insc);
                }}
                disabled={loading}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                title="Actualiser"
              >
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
              <button onClick={() => openModal()} className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors">
                <FaPlus className="w-3.5 h-3.5" /> Nouvelle inscription
              </button>
            </div>
          </div>
        </div>

        {/* Alertes éligibles */}
        {!loadingEligibles && eligibles.length > 0 && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/10 p-4 space-y-3">
            <p className="flex items-center gap-2 text-sm font-medium text-amber-800 dark:text-amber-400">
              <FaBell className="w-3.5 h-3.5" /> {eligibles.length} agent(s) à inscrire prochainement (art. 48)
            </p>
            <div className="divide-y divide-amber-100 dark:divide-amber-500/20">
              {eligibles.map((n) => (
                <div key={n.agentId} className="py-2 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
                  <div>
                    <p className="text-sm text-gray-900 dark:text-gray-100">{n.nom}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {n.statut === "eligible" ? "Ancienneté de 3 ans atteinte" : `Ancienneté atteinte dans ${n.jours} j`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <DocumentsChecklist type="classe" agentId={n.agentId} nom={n.nom} documents={DOCUMENTS_REQUIS.classe} statut={n.statut} jours={n.jours} echeance={n.echeance} />
                    <button onClick={() => inscrireDepuisAlerte(n)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors">
                      Inscrire
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input className={`${inputBase} pl-9`} placeholder="Rechercher un agent..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputBase} lg:w-52 appearance-none`} value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="Inscrit">Inscrit</option>
              <option value="Avis rendu">Avis rendu</option>
            </select>
            {(search || filtreStatut) && (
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
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> inscription(s)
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
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Classe actuelle</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ancienneté échelon</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Avis CAP</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Statut</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Dossier</th>
                  <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={7} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucune inscription enregistrée
                    </td>
                  </tr>
                ) : (
                  paginated.map((i) => (
                    <tr key={i.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                        {i.agent?.nom} {i.agent?.prenom}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{i.classeActuelle}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{i.dateAncienneteEchelon}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400 max-w-xs truncate">{i.avisCAP || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${
                          i.statut === "Avis rendu"
                            ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }`}>
                          {i.statut || "Inscrit"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <DocumentsChecklist type="classe" agentId={i.agent?.id} nom={`${i.agent?.nom ?? ""} ${i.agent?.prenom ?? ""}`} documents={DOCUMENTS_REQUIS.classe} statut="eligible" />
                      </td>
                      <td className="px-4 py-3 text-right">
                        {i.statut !== "Avis rendu" && (
                          <button onClick={() => handleValiderAvis(i.id)} className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-medium transition-colors">
                            <FaClock className="w-2.5 h-2.5" /> Enregistrer l'avis
                          </button>
                        )}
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

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FaListOl className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Nouvelle inscription au tableau</h2>
              </div>
              <button onClick={requestClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Agent</label>
                <ComboboxAgent onSelect={(agent) => updateForm({ agent })} value={form.agent} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Classe actuelle</label>
                <select className={`${inputBase} appearance-none`} value={form.classeActuelle} onChange={(e) => updateForm({ classeActuelle: e.target.value })}>
                  <option value="">-- Sélectionner --</option>
                  <option value="Deuxième classe">Deuxième classe</option>
                  <option value="Première classe">Première classe</option>
                  <option value="Principalat">Principalat</option>
                  <option value="Classe exceptionnelle">Classe exceptionnelle</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date d'atteinte de l'échelon le plus élevé de cette classe</label>
                <input type="date" className={inputBase} value={form.dateAncienneteEchelon} onChange={(e) => updateForm({ dateAncienneteEchelon: e.target.value })} />
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1.5">
                  Inscription possible uniformément après {DUREE_ANCIENNETE_ANS} ans d'ancienneté à ce niveau (art. 48)
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Éléments de mérite (facultatif)</label>
                <textarea className={inputBase} rows={2} value={form.merite} onChange={(e) => updateForm({ merite: e.target.value })} />
              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
              <button onClick={requestClose} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Annuler
              </button>
              <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors">
                Enregistrer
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