import { useState, useEffect } from "react";
import { FaCheckDouble, FaTimes, FaExclamationTriangle, FaSearch } from "react-icons/fa";
import { completude, ancienneteDossier } from "./constants/integration";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const emptyDecision = {
  corps: "",
  cadreEchelle: "",
  classe: "Deuxième classe",
  echelon: "1",
  dateEffet: "",
  referenceArrete: "",
  motifRejet: "",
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

export default function Validation({ prefillId, onPrefillConsumed }) {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState(null);
  const [decision, setDecision] = useState(emptyDecision);

  useEffect(() => {
    fetchDossiersEnInstruction();
  }, []);

  // Ouverture automatique depuis l'onglet Dossiers ("Traiter")
  useEffect(() => {
    if (!prefillId || dossiers.length === 0) return;
    const d = dossiers.find((x) => String(x.id) === String(prefillId));
    if (d) {
      ouvrirDossier(d);
      onPrefillConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillId, dossiers]);

  async function fetchDossiersEnInstruction() {
    setLoading(true);
    try {
      const { data } = await api.get("/integration/candidats", {
        params: { statut: "En instruction" },
      });
      setDossiers(data);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  function ouvrirDossier(d) {
    setSelection(d);
    setDecision(emptyDecision);
  }

  const comp = selection ? completude(selection) : null;
  const peutValider = selection && selection.posteBudgetaireDisponible && comp.complet;

  async function handleValider() {
    if (!decision.corps || !decision.cadreEchelle || !decision.dateEffet) {
      alert("Corps, cadre/échelle et date d'effet sont obligatoires.");
      return;
    }
    try {
      await api.patch(`/integration/candidats/${selection.id}/valider`, decision);
      setDossiers((prev) => prev.filter((d) => d.id !== selection.id));
      setSelection(null);
    } catch (e) {
      console.error("Erreur de validation", e);
      alert(e.response?.data?.message || "Erreur de validation");
    }
  }

  async function handleRejeter() {
    if (!decision.motifRejet) {
      alert("Un motif de rejet doit être renseigné.");
      return;
    }
    try {
      await api.patch(`/integration/candidats/${selection.id}/rejeter`, {
        motifRejet: decision.motifRejet,
      });
      setDossiers((prev) => prev.filter((d) => d.id !== selection.id));
      setSelection(null);
    } catch (e) {
      console.error("Erreur de rejet", e);
      alert(e.response?.data?.message || "Erreur de rejet");
    }
  }

  const filtres = dossiers.filter((d) =>
    `${d.nom || ""} ${d.prenom || ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <FaCheckDouble className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                Validation de l'intégration
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Loi n°2003-011, art. 18 — décision finale (arrêté d'intégration)
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LISTE */}
          <div className="lg:col-span-1 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden self-start">
            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
              Dossiers en instruction{" "}
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">({filtres.length})</span>
            </div>

            <div className="p-3 border-b border-gray-100 dark:border-gray-800 relative">
              <FaSearch className="absolute left-6 top-6 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input
                className={`${inputBase} pl-9`}
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="max-h-[500px] overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
              {loading && <p className="p-4 text-sm text-gray-400 dark:text-gray-500">Chargement…</p>}
              {!loading && filtres.length === 0 && (
                <p className="p-4 text-sm text-gray-400 dark:text-gray-500">Aucun dossier en instruction</p>
              )}
              {filtres.map((d) => {
                const c = completude(d);
                return (
                  <button
                    key={d.id}
                    onClick={() => ouvrirDossier(d)}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                      selection?.id === d.id ? "bg-emerald-50 dark:bg-emerald-500/10" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-gray-900 dark:text-gray-100">{d.nom} {d.prenom}</p>
                      <span className={`text-xs font-medium ${c.complet ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                        {c.fournies}/{c.total}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{d.departementEmployeur}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DÉCISION */}
          <div className="lg:col-span-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-6">
            {!selection ? (
              <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-12">
                Sélectionnez un dossier à traiter
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                      {selection.nom} {selection.prenom}
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {selection.posteActuel || "—"} · {selection.departementEmployeur || "—"}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelection(null)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <FaTimes className="w-3 h-3" />
                  </button>
                </div>

                {/* Résumé du parcours */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {[
                    ["Engagement ECD", selection.dateEngagement ? new Date(selection.dateEngagement).toLocaleDateString("fr-FR") : "—"],
                    ["Ancienneté", `${ancienneteDossier(selection)} ans`],
                    ["Avenants", selection.avenants?.length || 0],
                    ["Renouvellements", selection.renouvellements?.length || 0],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{label}</p>
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>

                {!selection.posteBudgetaireDisponible && (
                  <p className="flex items-center gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-3">
                    <FaExclamationTriangle className="w-3 h-3 shrink-0" />
                    Poste budgétaire non confirmé — l'intégration ne peut pas être validée en l'état (art. 18).
                  </p>
                )}

                {!comp.complet && (
                  <div className="text-xs text-amber-800 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg p-3 space-y-1">
                    <p className="flex items-center gap-2 font-medium">
                      <FaExclamationTriangle className="w-3 h-3 shrink-0" />
                      Dossier incomplet — pièces obligatoires manquantes :
                    </p>
                    <ul className="list-disc pl-8">
                      {comp.manquantes.map((p) => <li key={p.id}>{p.label}</li>)}
                    </ul>
                    <p className="text-[11px]">À compléter depuis l'onglet « Dossiers ».</p>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Field label="Corps d'affectation" value={decision.corps} onChange={(v) => setDecision((d) => ({ ...d, corps: v }))} />
                  <Field label="Cadre / échelle" placeholder="Ex : Cadre B, échelle B2" value={decision.cadreEchelle} onChange={(v) => setDecision((d) => ({ ...d, cadreEchelle: v }))} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Classe</label>
                    <select
                      className={`${inputBase} appearance-none`}
                      value={decision.classe}
                      onChange={(e) => setDecision((d) => ({ ...d, classe: e.target.value }))}
                    >
                      <option value="Deuxième classe">Deuxième classe</option>
                      <option value="Première classe">Première classe</option>
                      <option value="Principalat">Principalat</option>
                      <option value="Classe exceptionnelle">Classe exceptionnelle</option>
                    </select>
                  </div>
                  <Field label="Échelon" value={decision.echelon} onChange={(v) => setDecision((d) => ({ ...d, echelon: v }))} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Field label="Date d'effet" type="date" value={decision.dateEffet} onChange={(v) => setDecision((d) => ({ ...d, dateEffet: v }))} />
                  <Field label="Référence de l'arrêté" value={decision.referenceArrete} onChange={(v) => setDecision((d) => ({ ...d, referenceArrete: v }))} />
                </div>

                <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Motif de rejet (si applicable)
                  </label>
                  <textarea
                    className={inputBase}
                    rows={2}
                    value={decision.motifRejet}
                    onChange={(e) => setDecision((d) => ({ ...d, motifRejet: e.target.value }))}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={handleRejeter}
                    className="px-4 py-2 rounded-lg border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  >
                    Rejeter
                  </button>
                  <button
                    onClick={handleValider}
                    disabled={!peutValider}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
                  >
                    Valider l'intégration
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}