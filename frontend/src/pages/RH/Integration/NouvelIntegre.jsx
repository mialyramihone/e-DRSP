import { useState, useEffect, useMemo } from "react";
import { FaUserPlus, FaPlus, FaTimes, FaSearch, FaUndo, FaSyncAlt } from "react-icons/fa";
import Skeleton from "../../../components/Skeleton";
import DossierChecklist from "../../../components/DossierChecklist";
import ParcoursContractuel from "./components/ParcoursContractuel";
import {
  getPieces,
  completude,
  ancienneteAnnees,
  ancienneteDossier,
  statutTone,
} from "./constants/integration";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const emptyForm = {
  nom: "",
  prenom: "",
  cin: "",
  dateNaissance: "",
  posteActuel: "",
  departementEmployeur: "",
  dateEngagement: "",
  referenceEngagement: "",
  avenants: [],
  renouvellements: [],
  posteBudgetaireDisponible: false,
  referencePoste: "",
  justificationBesoin: "",
  pieces: {},
};

function Field({ label, value, onChange, type = "text", placeholder }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
      <input
        type={type}
        className={inputBase}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default function NouvelIntegre() {
  const [candidats, setCandidats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchCandidats();
  }, []);

  async function fetchCandidats() {
    setLoading(true);
    try {
      const { data } = await api.get("/integration/candidats");
      setCandidats(data);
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
    if (!form.nom || !form.prenom || !form.departementEmployeur || !form.dateEngagement) {
      alert("Nom, prénom, département employeur et date d'engagement sont obligatoires.");
      return;
    }
    try {
      const payload = { ...form, ancienneteAnnees: ancienneteAnnees(form.dateEngagement) };
      const { data: created } = await api.post("/integration/candidats", payload);
      setCandidats((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
      alert(e.response?.data?.message || "Erreur d'enregistrement");
    }
  }

  const filtres = useMemo(() => {
    const term = search.toLowerCase();
    return candidats.filter((c) =>
      `${c.nom || ""} ${c.prenom || ""} ${c.cin || ""}`.toLowerCase().includes(term)
    );
  }, [candidats, search]);

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaUserPlus className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Déclarations d'intégration
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Agents non encadrés (Loi n°94-025) — intégration selon Loi n°2003-011, art. 18
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchCandidats}
                disabled={loading}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                title="Actualiser"
              >
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                onClick={openModal}
                className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <FaPlus className="w-3.5 h-3.5" />
                Nouvelle déclaration
              </button>
            </div>
          </div>
        </div>

        {/* RECHERCHE */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-3 flex items-center gap-2">
          <FaSearch className="text-gray-400 dark:text-gray-500 w-3.5 h-3.5 shrink-0" />
          <input
            className="w-full bg-transparent outline-none text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            placeholder="Rechercher un agent par nom, prénom ou CIN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 shrink-0">
              <FaUndo className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* TABLEAU */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 text-xs">
            {loading ? (
              <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
            ) : (
              <span className="text-gray-500 dark:text-gray-400">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> déclaration(s)
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <tr>
                  {["Agent non encadré", "CIN", "Département", "Ancienneté", "Poste budgétaire", "Dossier", "Statut"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={6} cols={7} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucune déclaration enregistrée
                    </td>
                  </tr>
                ) : (
                  filtres.map((c) => {
                    const comp = completude(c);
                    const anc = ancienneteDossier(c);
                    return (
                      <tr key={c.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900 dark:text-gray-100">{c.nom} {c.prenom}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{c.posteActuel || "—"}</p>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{c.cin || "—"}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{c.departementEmployeur || "—"}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{anc ? `${anc} ans` : "—"}</td>
                        <td className="px-4 py-3">
                          {c.posteBudgetaireDisponible ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                              Disponible
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400">
                              Indisponible
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium ${comp.complet ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                            {comp.fournies}/{comp.total}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${statutTone(c.statut || "Déclaré")}`}>
                            {c.statut || "Déclaré"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FaUserPlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Nouvelle déclaration d'intégration
                </h2>
              </div>
              <button onClick={requestClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Field label="Nom" value={form.nom} onChange={(v) => updateForm({ nom: v })} />
                <Field label="Prénom" value={form.prenom} onChange={(v) => updateForm({ prenom: v })} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Field label="CIN" value={form.cin} onChange={(v) => updateForm({ cin: v })} />
                <Field label="Date de naissance" type="date" value={form.dateNaissance} onChange={(v) => updateForm({ dateNaissance: v })} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Field label="Poste actuel (agent non encadré)" value={form.posteActuel} onChange={(v) => updateForm({ posteActuel: v })} />
                <Field label="Département employeur" value={form.departementEmployeur} onChange={(v) => updateForm({ departementEmployeur: v })} />
              </div>

              <ParcoursContractuel value={form} onChange={updateForm} />

              <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg p-3 space-y-3">
                <label className="flex items-center gap-2 text-sm text-amber-900 dark:text-amber-400">
                  <input
                    type="checkbox"
                    checked={form.posteBudgetaireDisponible}
                    onChange={(e) => updateForm({ posteBudgetaireDisponible: e.target.checked })}
                    className="accent-amber-600"
                  />
                  Poste budgétaire disponible (condition légale, art. 18)
                </label>
                {form.posteBudgetaireDisponible ? (
                  <input
                    className={inputBase}
                    placeholder="Référence du poste budgétaire"
                    value={form.referencePoste}
                    onChange={(e) => updateForm({ referencePoste: e.target.value })}
                  />
                ) : (
                  <p className="text-xs text-amber-800 dark:text-amber-400">
                    La déclaration peut être enregistrée, mais l'intégration ne pourra pas être validée tant que le poste n'est pas confirmé.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Justification du besoin du département employeur
                </label>
                <textarea
                  className={inputBase}
                  rows={3}
                  value={form.justificationBesoin}
                  onChange={(e) => updateForm({ justificationBesoin: e.target.value })}
                />
              </div>

              <DossierChecklist
                items={getPieces(form)}
                value={form.pieces}
                onChange={(pieces) => updateForm({ pieces })}
              />
              <p className="text-[11px] text-gray-400 dark:text-gray-500">
                Les pièces manquantes pourront être complétées pendant l'instruction du dossier.
              </p>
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