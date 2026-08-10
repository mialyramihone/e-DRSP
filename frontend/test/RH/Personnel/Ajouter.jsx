import { useState } from "react";

import InfosPersonnelles from "./components/InfosPersonnelles";
import InfosAdministratives from "./components/InfosAdministratives";
import InfosProfessionnelles from "./components/InfosProfessionnelles";
import SituationFamiliale from "./components/SituationFamiliale";
import DiplomesFormations from "./components/DiplomesFormations";
import Documents from "./components/Documents";
import Historique from "./components/Historique";
import { Champ, inputBase } from "./components/Champ";
import { FaExclamationTriangle, FaTimes, FaSpinner } from "react-icons/fa";

export default function Ajouter({ onClose }) {
  const [statut, setStatut] = useState("fonctionnaire");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const handleEnregistrer = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      // TODO : remplacer par l'appel API réel (ex: POST /api/personnels)
      await new Promise((resolve) => setTimeout(resolve, 1000));

      onClose?.();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement :", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAnnulerClick = () => {
    if (isSubmitting) return;

    if (isDirty) {
      setShowCancelConfirm(true);
    } else {
      onClose?.();
    }
  };

  const confirmerAnnulation = () => {
    setShowCancelConfirm(false);
    onClose?.();
  };

  return (
    <div className="space-y-8" onChange={() => setIsDirty(true)}>

      {/*  STATUT UNIQUE (UNE SEULE FOIS) */}
      <section className="bg-white p-6 rounded-xl shadow">

        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Statut du personnel
        </h3>

        <Champ label="Choisir le statut">
          <select
            className={inputBase}
            value={statut}
            onChange={(e) => setStatut(e.target.value)}
          >
            <option value="fonctionnaire">Fonctionnaire</option>
            <option value="non_fonctionnaire">Non-fonctionnaire</option>
          </select>
        </Champ>

      </section>

      {/* 1. Informations personnelles */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Informations personnelles
        </h3>
        <InfosPersonnelles statut={statut} />
      </section>

      {/* 2. Informations administratives */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Informations administratives
        </h3>
        <InfosAdministratives statut={statut} />
      </section>

      {/* 3. Informations professionnelles */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Informations professionnelles
        </h3>
        <InfosProfessionnelles statut={statut} />
      </section>

      {/* 4. Situation familiale */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Situation familiale
        </h3>
        <SituationFamiliale />
      </section>

      {/* 5. Diplômes et formations */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Diplômes et formations
        </h3>
        <DiplomesFormations />
      </section>

      {/* 6. Documents */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Documents
        </h3>
        <Documents />
      </section>

      {/* 7. Historique administratif */}
      <section className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-green-900 border-b pb-3 mb-6">
          Historique administratif
        </h3>
        <Historique />
      </section>

      {/* Actions */}
      <div className="bg-white flex justify-end gap-3">
        <button
          type="button"
          onClick={handleAnnulerClick}
          disabled={isSubmitting}
          className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Annuler
        </button>

        <button
          type="button"
          onClick={handleEnregistrer}
          disabled={isSubmitting}
          className="px-6 py-2 rounded-lg bg-green-900 text-white hover:bg-green-800 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 min-w-32.5 justify-center"
        >
          {isSubmitting ? (
            <>
              <FaSpinner className="animate-spin" size={14} />
              Enregistrement...
            </>
          ) : (
            "Enregistrer"
          )}
        </button>
      </div>

      {/* Confirmation d'annulation */}
      {showCancelConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowCancelConfirm(false)}
          />

          <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
            <button
              onClick={() => setShowCancelConfirm(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
            >
              <FaTimes size={16} />
            </button>

            <div className="pt-8 pb-6 px-6 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-4">
                <FaExclamationTriangle className="text-amber-600" size={26} />
              </div>

              <h3 className="text-lg font-semibold text-gray-800">
                Annuler la saisie ?
              </h3>

              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                Toutes les informations non enregistrées seront perdues. Voulez-vous vraiment quitter cette page ?
              </p>

              <div className="flex gap-3 w-full mt-6">
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="flex-1 px-4 py-2.5 text-sm font-medium bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                >
                  Continuer la saisie
                </button>

                <button
                  onClick={confirmerAnnulation}
                  className="flex-1 px-4 py-2.5 text-sm font-medium bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition"
                >
                  Quitter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}