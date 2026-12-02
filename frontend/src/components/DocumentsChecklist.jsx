import React, { useState } from "react";
import {
  FaTimes,
  FaCheckSquare,
  FaRegSquare,
  FaClipboardList,
  FaExclamationTriangle,
} from "react-icons/fa";
import { useChecklistState } from "./useChecklistState";

export default function DocumentsChecklist({
  type,
  agentId,
  nom,
  documents,
  statut,
  jours,
  echeance,
  open: openControlled,
  onClose,
}) {
  const isControlled = openControlled !== undefined;
  const [openInterne, setOpenInterne] = useState(false);
  const open = isControlled ? openControlled : openInterne;

  function fermer() {
    isControlled ? onClose?.() : setOpenInterne(false);
  }

  const { toggle, isChecked, progres } = useChecklistState();
  const { fait, total, complet } = progres(type, agentId, documents.length);

  return (
    <>
      {!isControlled && (
        <button
          onClick={() => setOpenInterne(true)}
          className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full border ${
            complet
              ? "border-green-200 bg-green-50 text-green-700"
              : statut === "eligible"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          <FaClipboardList /> Documents {fait}/{total}
        </button>
      )}

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg max-h-[85vh] flex flex-col">
            <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-green-800">{nom}</h2>
                <p className="text-xs text-gray-500">Pièces à réunir pour le dossier</p>
              </div>
              <button onClick={fermer} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              {statut === "eligible" ? (
                <p className="text-sm text-red-600 font-medium flex items-center gap-2">
                  <FaExclamationTriangle /> Échéance atteinte — dossier à traiter sans délai.
                </p>
              ) : (
                jours !== undefined && (
                  <p className="text-sm text-gray-600">
                    Échéance dans <span className="font-medium">{jours} jours</span>
                    {echeance ? ` (${echeance.toLocaleDateString("fr-FR")})` : ""}.
                  </p>
                )
              )}

              <div className="space-y-2">
                {documents.map((doc, idx) => {
                  const done = isChecked(type, agentId, idx);
                  return (
                    <label
                      key={idx}
                      className="flex items-start gap-2 text-sm p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <button
                        type="button"
                        onClick={() => toggle(type, agentId, idx)}
                        className="mt-0.5 text-green-700 shrink-0"
                      >
                        {done ? <FaCheckSquare /> : <FaRegSquare />}
                      </button>
                      <span className={done ? "line-through text-gray-400" : "text-gray-700"}>
                        {doc}
                      </span>
                    </label>
                  );
                })}
              </div>

              {complet && (
                <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg p-3">
                  Dossier complet — prêt pour signature / transmission.
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 px-6 py-4 flex justify-end">
              <button
                onClick={fermer}
                className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}