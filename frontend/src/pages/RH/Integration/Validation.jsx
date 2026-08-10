import React, { useState, useEffect } from "react";
import { FaCheckDouble, FaTimes, FaExclamationTriangle } from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 18 : la décision finale d'intégration affecte l'agent à un
// corps, cadre/échelle, classe et échelon. Cette validation transforme un
// "agent non encadré" en fonctionnaire (à répercuter dans le module
// Personnel une fois l'API Laravel branchée).
export default function Validation() {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selection, setSelection] = useState(null);
  const [decision, setDecision] = useState({
    corps: "",
    cadreEchelle: "",
    classe: "Deuxième classe",
    echelon: "1",
    dateEffet: "",
    referenceArrete: "",
    motifRejet: "",
  });

  useEffect(() => {
    fetchDossiersEnInstruction();
  }, []);

  async function fetchDossiersEnInstruction() {
    setLoading(true);
    try {
      const res = await fetch(
        "/api/integration/candidats?statut=En instruction"
      );
      setDossiers(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  function ouvrirDossier(d) {
    setSelection(d);
    setDecision({
      corps: "",
      cadreEchelle: "",
      classe: "Deuxième classe",
      echelon: "1",
      dateEffet: "",
      referenceArrete: "",
      motifRejet: "",
    });
  }

  async function handleValider() {
    if (!decision.corps || !decision.cadreEchelle || !decision.dateEffet) return;
    try {
      const res = await fetch(
        `/api/integration/candidats/${selection.id}/valider`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(decision),
        }
      );
      await res.json();
      setDossiers((prev) => prev.filter((d) => d.id !== selection.id));
      setSelection(null);
    } catch (e) {
      console.error("Erreur de validation", e);
    }
  }

  async function handleRejeter() {
    if (!decision.motifRejet) {
      alert("Un motif de rejet doit être renseigné.");
      return;
    }
    try {
      const res = await fetch(
        `/api/integration/candidats/${selection.id}/rejeter`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ motifRejet: decision.motifRejet }),
        }
      );
      await res.json();
      setDossiers((prev) => prev.filter((d) => d.id !== selection.id));
      setSelection(null);
    } catch (e) {
      console.error("Erreur de rejet", e);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaCheckDouble className="text-green-700" />
          Validation de l'intégration
        </h1>
        <p className="text-sm text-gray-500">
          Loi n°2003-011, art. 18 — décision finale (arrêté d'intégration)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-xl shadow overflow-hidden">
          <div className="bg-green-50 text-green-800 px-4 py-3 text-sm font-medium">
            Dossiers en instruction
          </div>
          <div className="max-h-125 overflow-y-auto divide-y divide-gray-100">
            {loading && (
              <p className="p-4 text-sm text-gray-400">Chargement...</p>
            )}
            {!loading && dossiers.length === 0 && (
              <p className="p-4 text-sm text-gray-400">
                Aucun dossier en instruction
              </p>
            )}
            {dossiers.map((d) => (
              <button
                key={d.id}
                onClick={() => ouvrirDossier(d)}
                className={`w-full text-left px-4 py-3 text-sm hover:bg-green-50 ${
                  selection?.id === d.id ? "bg-green-50" : ""
                }`}
              >
                <p className="font-medium text-gray-800">
                  {d.nom} {d.prenom}
                </p>
                <p className="text-xs text-gray-500">
                  {d.departementEmployeur}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow p-6">
          {!selection ? (
            <p className="text-sm text-gray-400 text-center py-12">
              Sélectionnez un dossier à traiter
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-green-800">
                  {selection.nom} {selection.prenom}
                </h2>
                <button
                  onClick={() => setSelection(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimes />
                </button>
              </div>

              {!selection.posteBudgetaireDisponible && (
                <p className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                  <FaExclamationTriangle /> Poste budgétaire non confirmé —
                  l'intégration ne peut pas être validée en l'état (art. 18).
                </p>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Corps d'affectation
                  </label>
                  <input
                    className={inputBase}
                    value={decision.corps}
                    onChange={(e) =>
                      setDecision((d) => ({ ...d, corps: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cadre / échelle
                  </label>
                  <input
                    className={inputBase}
                    placeholder="Ex : Cadre B, échelle B2"
                    value={decision.cadreEchelle}
                    onChange={(e) =>
                      setDecision((d) => ({
                        ...d,
                        cadreEchelle: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Classe
                  </label>
                  <select
                    className={inputBase}
                    value={decision.classe}
                    onChange={(e) =>
                      setDecision((d) => ({ ...d, classe: e.target.value }))
                    }
                  >
                    <option value="Deuxième classe">Deuxième classe</option>
                    <option value="Première classe">Première classe</option>
                    <option value="Principalat">Principalat</option>
                    <option value="Classe exceptionnelle">
                      Classe exceptionnelle
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Échelon
                  </label>
                  <input
                    className={inputBase}
                    value={decision.echelon}
                    onChange={(e) =>
                      setDecision((d) => ({ ...d, echelon: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date d'effet
                  </label>
                  <input
                    type="date"
                    className={inputBase}
                    value={decision.dateEffet}
                    onChange={(e) =>
                      setDecision((d) => ({ ...d, dateEffet: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Référence de l'arrêté
                  </label>
                  <input
                    className={inputBase}
                    value={decision.referenceArrete}
                    onChange={(e) =>
                      setDecision((d) => ({
                        ...d,
                        referenceArrete: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Motif de rejet (si applicable)
                  </label>
                  <textarea
                    className={inputBase}
                    rows={2}
                    value={decision.motifRejet}
                    onChange={(e) =>
                      setDecision((d) => ({
                        ...d,
                        motifRejet: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={handleRejeter}
                  className="px-4 py-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50"
                >
                  Rejeter
                </button>
                <button
                  onClick={handleValider}
                  disabled={!selection.posteBudgetaireDisponible}
                  className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 disabled:opacity-40 disabled:cursor-not-allowed text-white"
                >
                  Valider l'intégration
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}