import React, { useState, useEffect } from "react";
import { FaFileSignature, FaTimes, FaInfoCircle } from "react-icons/fa";
import SelecteurAgent from "./SelecteurAgent";
import api from "../services/api";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

function calculerDateReprise(dateDepart, nombreJours) {
  if (!dateDepart || !nombreJours) return null;
  let d = new Date(dateDepart);
  let joursComptes = 0;
  while (joursComptes < Number(nombreJours)) {
    d.setDate(d.getDate() + 1);
    const jour = d.getDay();
    if (jour !== 0 && jour !== 6) joursComptes++;
  }
  let reprise = new Date(d);
  reprise.setDate(reprise.getDate() + 1);
  while (reprise.getDay() === 0 || reprise.getDay() === 6) {
    reprise.setDate(reprise.getDate() + 1);
  }
  return reprise;
}

const emptyForm = {
  agent_id: "",
  nombre_jours: "",
  motif: "",
  date_depart: "",
};

export default function FormulaireAutorisationAbsence({ onClose, onRefresh }) {
  const [form, setForm] = useState(emptyForm);
  const [dirty, setDirty] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const [agents, setAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(true);

  useEffect(() => {
    fetchAgents();
  }, []);

  async function fetchAgents() {
    setLoadingAgents(true);
    try {
      const res = await api.get("/agents", { params: { per_page: 1000 } });
      const json = res.data;
      setAgents(Array.isArray(json) ? json : json.data ?? []);
    } catch (e) {
      console.error("Erreur de chargement des agents", e);
      setAgents([]);
    } finally {
      setLoadingAgents(false);
    }
  }

  function updateForm(patch) {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
    setSaveError(null);
  }

  const dateReprise = calculerDateReprise(form.date_depart, form.nombre_jours);

  function requestClose() {
    dirty ? setShowConfirmClose(true) : onClose();
  }

  async function handleSave() {
    if (!form.agent_id || !form.nombre_jours || !form.motif || !form.date_depart) {
      setSaveError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (Number(form.nombre_jours) > 3) {
      setSaveError("Maximum 3 jours par demande d'autorisation d'absence.");
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      await api.post("/autorisations-absence", {
        ...form,
        date_reprise: dateReprise?.toISOString().slice(0, 10),
      });
      onRefresh?.();
      onClose();
    } catch (e) {
      setSaveError(e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-xl max-h-[90vh] flex flex-col">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-xl">
          <h2 className="text-lg font-semibold text-green-800 flex items-center gap-2">
            <FaFileSignature className="text-green-700" />
            Demande d'autorisation d'absence
          </h2>
          <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
            <FaTimes />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-4">
          <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
            Date de la demande : {new Date().toLocaleDateString("fr-FR")} · Lieu de
            service : en service à la chefferie de la DRSP
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Agent</label>
            <SelecteurAgent
              agents={agents}
              loadingAgents={loadingAgents}
              value={form.agent_id}
              onSelect={(agentId) => updateForm({ agent_id: agentId })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre de jours <span className="text-gray-400 font-normal">(max. 3)</span>
              </label>
              <input
                type="number"
                step="0.5"
                max={3}
                className={inputBase}
                value={form.nombre_jours}
                onChange={(e) => updateForm({ nombre_jours: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de départ
              </label>
              <input
                type="date"
                className={inputBase}
                value={form.date_depart}
                onChange={(e) => updateForm({ date_depart: e.target.value })}
              />
            </div>
          </div>

          {dateReprise && (
            <p className="flex items-center gap-2 text-xs text-gray-500">
              <FaInfoCircle /> Date de reprise de service (hors week-end) :{" "}
              {dateReprise.toLocaleDateString("fr-FR")}
            </p>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Motif</label>
            <textarea
              className={inputBase}
              rows={2}
              value={form.motif}
              onChange={(e) => updateForm({ motif: e.target.value })}
            />
          </div>

          {saveError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
              {saveError}
            </p>
          )}
        </div>

        <div className="border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
          <button
            onClick={requestClose}
            disabled={saving}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white disabled:opacity-50"
          >
            {saving ? "Enregistrement..." : "Soumettre pour avis du directeur"}
          </button>
        </div>
      </div>

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4">
            <p className="text-sm text-gray-700">
              Des modifications non enregistrées seront perdues. Confirmer la fermeture ?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmClose(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                Continuer
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white"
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