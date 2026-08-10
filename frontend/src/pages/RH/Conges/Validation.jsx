import React, { useState, useEffect } from "react";
import {
  FaUserCheck,
  FaCheck,
  FaTimesCircle,
  FaEye,
  FaExclamationTriangle,
  FaInfoCircle,
} from "react-icons/fa";
import { useAuth } from "/src/context/AuthContext";
import api from "../../../lib/api";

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
      const res = await api.get("/conges/demandes", {
        params: { statut: "En attente" },
      });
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

  function askRefuse(d) {
    openDetail(d);
    setMode("refuse");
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
      setErreurMotif(
        "Le rejet d'une demande de congé doit être justifié par écrit (art. 7, al. 2)."
      );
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
      throw new Error(
        "Impossible d'identifier l'agent connecté (traite_par_id manquant)."
      );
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

  const dateFinSelected = selected
    ? calculerDateFin(selected.dateDebut, selected.nombreJours)
    : null;
  const dateRepriseSelected = calculerDateReprise(dateFinSelected);
  const depasseSoldeSelected =
    selected?.type === "Congé annuel" &&
    soldeSelected !== null &&
    Number(selected.nombreJours) > soldeSelected;
  const alertesSelected = selected ? getAlertes(selected) : [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaUserCheck className="text-green-700" />
          Validation des congés
        </h1>
        <p className="text-sm text-gray-500">
          Demandes en attente d'approbation par le directeur — Décret n°2004-812
        </p>
      </div>

      {loadError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-4">
          {loadError}
        </div>
      )}

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Début</th>
              <th className="text-left px-4 py-3">Jours</th>
              <th className="text-left px-4 py-3">Motif</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Chargement...
                </td>
              </tr>
            )}
            {!loading && !loadError && demandes.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Aucune demande en attente
                </td>
              </tr>
            )}
            {demandes.map((d) => {
              const alertes = getAlertes(d);
              return (
                <tr key={d.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    {d.agent?.nom} {d.agent?.prenom}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {d.type}
                      {alertes.length > 0 && (
                        <FaExclamationTriangle
                          className="text-amber-500 shrink-0"
                          title={alertes.join(" ")}
                        />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">{d.dateDebut}</td>
                  <td className="px-4 py-3">{d.nombreJours}</td>
                  <td className="px-4 py-3 max-w-xs truncate">{d.motif}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openDetail(d)}
                        className="flex items-center gap-1 px-3 py-1 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 text-xs"
                      >
                        <FaEye /> Détails
                      </button>
                      <button
                        onClick={() => askRefuse(d)}
                        className="flex items-center gap-1 px-3 py-1 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 text-xs"
                      >
                        <FaTimesCircle /> Refuser
                      </button>
                      <button
                        onClick={() => askApprove(d)}
                        className="flex items-center gap-1 px-3 py-1 rounded-lg bg-green-700 hover:bg-green-800 text-white text-xs"
                      >
                        <FaCheck /> Approuver
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 rounded-t-xl">
              <h2 className="text-lg font-semibold text-green-800">
                {mode === "refuse"
                  ? "Refuser la demande"
                  : mode === "approve"
                  ? "Approuver la demande"
                  : "Détail de la demande"}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {REFERENCES_LEGALES[selected.type]}
              </p>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-gray-500">Agent</span>
                <span className="text-gray-800">
                  {selected.agent?.nom} {selected.agent?.prenom}
                </span>
                <span className="text-gray-500">Type</span>
                <span className="text-gray-800">{selected.type}</span>
                <span className="text-gray-500">Date de début</span>
                <span className="text-gray-800">{selected.dateDebut}</span>
                <span className="text-gray-500">Nombre de jours</span>
                <span className="text-gray-800">{selected.nombreJours}</span>
                <span className="text-gray-500">Date de fin</span>
                <span className="text-gray-800">
                  {dateFinSelected
                    ? dateFinSelected.toLocaleDateString("fr-FR")
                    : "—"}
                </span>
                <span className="text-gray-500">Reprise de service</span>
                <span className="text-gray-800">
                  {dateRepriseSelected
                    ? dateRepriseSelected.toLocaleDateString("fr-FR")
                    : "—"}
                </span>
                {selected.type === "Congé annuel" && (
                  <>
                    <span className="text-gray-500">Solde disponible</span>
                    <span className="text-gray-800">
                      {soldeSelected !== null ? `${soldeSelected} j` : "…"}
                    </span>
                  </>
                )}
              </div>

              {selected.motif && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Motif / justificatif</p>
                  <p className="text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg p-3">
                    {selected.motif}
                  </p>
                </div>
              )}

              {depasseSoldeSelected && (
                <p className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  <FaExclamationTriangle className="mt-0.5 shrink-0" />
                  La durée demandée dépasse le solde disponible ({soldeSelected} j).
                  Un refus pour ce motif doit être justifié par écrit (art. 7, al. 2).
                </p>
              )}

              {alertesSelected.map((a, i) => (
                <p
                  key={i}
                  className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3"
                >
                  <FaExclamationTriangle className="mt-0.5 shrink-0" />
                  {a}
                </p>
              ))}

              {mode === "refuse" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Motif du refus <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    rows={3}
                    placeholder="Ex. : nécessités de service, solde insuffisant..."
                    value={motifRefus}
                    onChange={(e) => {
                      setMotifRefus(e.target.value);
                      if (erreurMotif) setErreurMotif("");
                    }}
                  />
                  <p className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                    <FaInfoCircle /> Obligatoire — art. 7, al. 2 du décret n°2004-812.
                  </p>
                  {erreurMotif && (
                    <p className="text-xs text-red-600 mt-1">{erreurMotif}</p>
                  )}
                </div>
              )}

              {actionError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                  {actionError}
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                disabled={processing}
              >
                Annuler
              </button>
              {mode === "detail" && (
                <>
                  <button
                    onClick={() => setMode("refuse")}
                    className="px-4 py-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50"
                  >
                    Refuser
                  </button>
                  <button
                    onClick={() => setMode("approve")}
                    className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white"
                  >
                    Approuver
                  </button>
                </>
              )}
              {mode === "approve" && (
                <button
                  onClick={confirmerApprobation}
                  disabled={processing}
                  className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white disabled:opacity-50"
                >
                  {processing ? "Traitement..." : "Confirmer l'approbation"}
                </button>
              )}
              {mode === "refuse" && (
                <button
                  onClick={confirmerRefus}
                  disabled={processing}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
                >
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