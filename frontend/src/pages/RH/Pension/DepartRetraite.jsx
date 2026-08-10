import React, { useState, useEffect } from "react";
import {
  FaDoorOpen,
  FaTimes,
  FaExclamationTriangle,
  FaInfoCircle,
} from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 75, dernier alinéa : l'agent a droit, avant son départ à la
// retraite, à une indemnité d'installation à jouissance immédiate, calculée
// proportionnellement aux années de services effectifs, sans dépasser 12
// mois du dernier salaire. La loi ne fixe pas la formule exacte de
// proportionnalité (renvoyée à un décret) : le nombre de mois est donc
// saisi manuellement ici, avec un plafond strict de 12 imposé par la loi.
const MOIS_MAX_INDEMNITE = 12;

export default function DepartRetraite() {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selection, setSelection] = useState(null);
  const [decision, setDecision] = useState({
    dateEffet: "",
    referenceArrete: "",
    dernierSalaire: "",
    moisIndemnite: "",
  });

  useEffect(() => {
    fetchDossiersEnInstruction();
  }, []);

  async function fetchDossiersEnInstruction() {
    setLoading(true);
    try {
      const res = await fetch("/api/pension/dossiers?statut=En instruction");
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
      dateEffet: "",
      referenceArrete: "",
      dernierSalaire: "",
      moisIndemnite: "",
    });
  }

  const moisDepasse = Number(decision.moisIndemnite) > MOIS_MAX_INDEMNITE;
  const indemniteEstimee =
    decision.dernierSalaire && decision.moisIndemnite
      ? Number(decision.dernierSalaire) * Number(decision.moisIndemnite)
      : null;

  async function handleAdmettre() {
    if (!decision.dateEffet || !decision.referenceArrete) return;
    if (moisDepasse) {
      alert(
        `L'indemnité d'installation ne peut pas dépasser ${MOIS_MAX_INDEMNITE} mois du dernier salaire (art. 75).`
      );
      return;
    }
    try {
      const res = await fetch(
        `/api/pension/dossiers/${selection.id}/admettre`,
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
      console.error("Erreur d'admission à la retraite", e);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaDoorOpen className="text-green-700" />
          Départ à la retraite
        </h1>
        <p className="text-sm text-gray-500">
          Loi n°2003-011, art. 75 — admission par arrêté et indemnité
          d'installation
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
                  {d.agent?.nom} {d.agent?.prenom}
                </p>
                <p className="text-xs text-gray-500">{d.regime}</p>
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
                  {selection.agent?.nom} {selection.agent?.prenom}
                </h2>
                <button
                  onClick={() => setSelection(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date d'effet du départ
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

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                <p className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <FaInfoCircle /> Indemnité d'installation de retraite
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dernier salaire mensuel
                    </label>
                    <input
                      type="number"
                      className={inputBase}
                      value={decision.dernierSalaire}
                      onChange={(e) =>
                        setDecision((d) => ({
                          ...d,
                          dernierSalaire: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre de mois (max {MOIS_MAX_INDEMNITE})
                    </label>
                    <input
                      type="number"
                      max={MOIS_MAX_INDEMNITE}
                      className={inputBase}
                      value={decision.moisIndemnite}
                      onChange={(e) =>
                        setDecision((d) => ({
                          ...d,
                          moisIndemnite: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
                {moisDepasse && (
                  <p className="flex items-center gap-2 text-sm text-red-600">
                    <FaExclamationTriangle /> Le plafond légal de{" "}
                    {MOIS_MAX_INDEMNITE} mois est dépassé (art. 75).
                  </p>
                )}
                {indemniteEstimee !== null && !moisDepasse && (
                  <p className="text-sm text-gray-700">
                    Indemnité estimée :{" "}
                    <span className="font-semibold">
                      {indemniteEstimee.toLocaleString("fr-FR")} Ar
                    </span>
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  La proportion exacte selon les années de service effectif
                  est fixée par décret (non précisée dans la loi elle-même) —
                  à ajuster une fois le décret d'application disponible.
                </p>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={handleAdmettre}
                  className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white"
                >
                  Admettre à la retraite
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}