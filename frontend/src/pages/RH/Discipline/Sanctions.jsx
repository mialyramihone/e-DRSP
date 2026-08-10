import React, { useState, useEffect } from "react";
import {
  FaGavel,
  FaPlus,
  FaTimes,
  FaExclamationTriangle,
  FaSearch,
  FaTrash,
} from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const SANCTIONS_1ER_DEGRE = ["Avertissement", "Blâme"];

const SANCTIONS_2E_DEGRE = [
  "Suspension de solde",
  "Radiation du tableau d'avancement",
  "Réduction de l'ancienneté",
  "Abaissement d'échelon",
  "Rétrogradation",
  "Mise à la retraite d'office",
  "Révocation sans suppression des droits à pension",
  "Révocation avec suppression des droits à pension",
];

const SANCTIONS_STAGIAIRE = ["Prolongation de stage", "Licenciement"];

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const emptyForm = {
  agent: null,
  categorieAgent: "titulaire", // titulaire | stagiaire
  degre: "1er", // 1er | 2e (uniquement pour titulaire)
  type: "",
  motif: "",
  date: "",
  avisConseilDiscipline: false,
  refConseilDiscipline: "",
};

export default function Sanctions() {
  const [sanctions, setSanctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchSanctions();
  }, []);

  async function fetchSanctions() {
    setLoading(true);
    try {
      const res = await fetch("/api/discipline/sanctions");
      const data = await res.json();
      setSanctions(data);
    } catch (e) {
      
        console.error("Erreur de chargement des sanctions", e);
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
    if (dirty) {
      setShowConfirmClose(true);
    } else {
      setShowModal(false);
    }
  }

  function confirmClose() {
    setShowConfirmClose(false);
    setShowModal(false);
    setForm(emptyForm);
    setDirty(false);
  }

  const typesDisponibles =
    form.categorieAgent === "stagiaire"
      ? SANCTIONS_STAGIAIRE
      : form.degre === "1er"
      ? SANCTIONS_1ER_DEGRE
      : SANCTIONS_2E_DEGRE;

  const requiertAvisConseil =
    form.categorieAgent === "titulaire" && form.degre === "2e";

  async function handleSave() {
    if (!form.agent || !form.type || !form.date) return;
    if (requiertAvisConseil && !form.avisConseilDiscipline) {
      alert(
        "Une sanction du 2e degré requiert l'avis préalable du Conseil de Discipline (art. 52)."
      );
      return;
    }
    try {
      const res = await fetch("/api/discipline/sanctions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setSanctions((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer cette sanction ?")) return;
    try {
      await fetch(`/api/discipline/sanctions/${id}`, { method: "DELETE" });
      setSanctions((prev) => prev.filter((s) => s.id !== id));
    } catch (e) {
      console.error("Erreur de suppression", e);
    }
  }

  const filtered = sanctions.filter((s) =>
    `${s.agent?.nom ?? ""} ${s.agent?.prenom ?? ""} ${s.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaGavel className="text-green-700" />
            Sanctions disciplinaires
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 52-53 — 1er et 2e degré
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle sanction
        </button>
      </div>

      <div className="bg-white rounded-xl shadow p-4 flex items-center gap-2">
        <FaSearch className="text-gray-400" />
        <input
          className={inputBase}
          placeholder="Rechercher un agent ou un type de sanction..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Degré</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Date</th>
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
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Aucune sanction enregistrée
                </td>
              </tr>
            )}
            {filtered.map((s) => (
              <tr key={s.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {s.agent?.nom} {s.agent?.prenom}
                </td>
                <td className="px-4 py-3">
                  {s.categorieAgent === "stagiaire"
                    ? "Stagiaire"
                    : s.degre === "1er"
                    ? "1er degré"
                    : "2e degré"}
                </td>
                <td className="px-4 py-3">{s.type}</td>
                <td className="px-4 py-3">{s.date}</td>
                <td className="px-4 py-3 max-w-xs truncate">{s.motif}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <h2 className="text-lg font-semibold text-green-800">
                Nouvelle sanction
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agent concerné
                </label>
                <ComboboxAgent
                  onSelect={(agent) => updateForm({ agent })}
                  value={form.agent}
                />
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    checked={form.categorieAgent === "titulaire"}
                    onChange={() =>
                      updateForm({ categorieAgent: "titulaire", type: "" })
                    }
                  />
                  Fonctionnaire titulaire
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    checked={form.categorieAgent === "stagiaire"}
                    onChange={() =>
                      updateForm({ categorieAgent: "stagiaire", type: "" })
                    }
                  />
                  Agent stagiaire
                </label>
              </div>

              {form.categorieAgent === "titulaire" && (
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      checked={form.degre === "1er"}
                      onChange={() => updateForm({ degre: "1er", type: "" })}
                    />
                    1er degré (prononcée par le Ministre)
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      checked={form.degre === "2e"}
                      onChange={() => updateForm({ degre: "2e", type: "" })}
                    />
                    2e degré (après avis du Conseil de Discipline)
                  </label>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type de sanction
                </label>
                <select
                  className={inputBase}
                  value={form.type}
                  onChange={(e) => updateForm({ type: e.target.value })}
                >
                  <option value="">-- Sélectionner --</option>
                  {typesDisponibles.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {requiertAvisConseil && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-2">
                  <p className="text-sm text-amber-800 flex items-center gap-2">
                    <FaExclamationTriangle /> Sanction du 2e degré : avis du
                    Conseil de Discipline requis (art. 52-53)
                  </p>
                  <label className="flex items-center gap-2 text-sm text-amber-900">
                    <input
                      type="checkbox"
                      checked={form.avisConseilDiscipline}
                      onChange={(e) =>
                        updateForm({ avisConseilDiscipline: e.target.checked })
                      }
                    />
                    Avis du Conseil de Discipline obtenu
                  </label>
                  {form.avisConseilDiscipline && (
                    <input
                      className={inputBase}
                      placeholder="Référence du dossier au Conseil de Discipline"
                      value={form.refConseilDiscipline}
                      onChange={(e) =>
                        updateForm({ refConseilDiscipline: e.target.value })
                      }
                    />
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de la sanction
                </label>
                <input
                  type="date"
                  className={inputBase}
                  value={form.date}
                  onChange={(e) => updateForm({ date: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motif
                </label>
                <textarea
                  className={inputBase}
                  rows={3}
                  value={form.motif}
                  onChange={(e) => updateForm({ motif: e.target.value })}
                />
              </div>
            </div>

            <div className="border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={requestClose}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4">
            <p className="text-sm text-gray-700">
              Des modifications non enregistrées seront perdues. Confirmer la
              fermeture ?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmClose(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                Continuer la saisie
              </button>
              <button
                onClick={confirmClose}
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