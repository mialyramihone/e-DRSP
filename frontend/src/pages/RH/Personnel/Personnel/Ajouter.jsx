import { useState } from "react";

import InformationsGeographiques from "../components/InformationsGeographiques";
import InformationsPersonnelles from "../components/InformationsPersonnelles";
import InformationsAdministratives from "../components/InformationsAdministratives";
import InformationsProfessionnelles from "../components/InformationsProfessionnelles";
import Observations from "../components/Observations";

const API_URL = `${import.meta.env.VITE_API_URL}/agents`;

const initialFormData = {
  geographique: { region: "HAUTE MATSIATRA", district: "", commune: "", nomFS: "", typeFS: "", service: "" },
  personnelles: {
    nom: "", prenom: "", genre: "", dateNaissance: "", lieuNaissance: "",
    nationalite: "Malagasy", situationMatrimoniale: "", adresse: "", telephone: "",
    email: "", cinNumero: "", cinDate: "", cinLieu: "", aDuplicata: false,
    duplicataNumero: "", duplicataDate: "", duplicataLieu: "",
  },
  administratives: { matricule: "", statut: "", corps: "", dateEntreeAdmin: "" },
  professionnelles: {
    categorieFonction: "", specialite: "", fonction: "", categorie: "", classe: "",
    echelon: "", dateEffet: "", dateComplementaire: "", derniereDistinction: "", dateObtention: "",
  },
  observations: "",
};

function buildPayload(formData) {
  const { geographique: g, personnelles: p, administratives: a, professionnelles: pr, observations } = formData;
  return {
    region: g.region, district: g.district, commune: g.commune,
    nom_formation_sanitaire: g.nomFS, type_formation_sanitaire: g.typeFS, service: g.service,
    nom: p.nom, prenom: p.prenom, genre: p.genre,
    date_naissance: p.dateNaissance || null,
    lieu_naissance: p.lieuNaissance, nationalite: p.nationalite,
    situation_matrimoniale: p.situationMatrimoniale, adresse: p.adresse,
    telephone: p.telephone, email: p.email,
    cin_numero: p.cinNumero.replace(/\s/g, ""),
    cin_date: p.cinDate || null, cin_lieu: p.cinLieu,
    cin_duplicata: p.aDuplicata,
    duplicata_numero: p.aDuplicata ? p.duplicataNumero.replace(/\s/g, "") : null,
    duplicata_date: p.aDuplicata ? p.duplicataDate || null : null,
    duplicata_lieu: p.aDuplicata ? p.duplicataLieu : null,
    matricule: a.matricule, statut_administratif: a.statut, corps: a.corps,
    date_entree_administration: a.dateEntreeAdmin || null,
    categorie_fonction: pr.categorieFonction, specialite: pr.specialite, fonction: pr.fonction,
    categorie: pr.categorie, classe: pr.classe, echelon: pr.echelon,
    date_effet: pr.dateEffet || null, date_complementaire: pr.dateComplementaire || null,
    derniere_distinction: pr.derniereDistinction, date_obtention: pr.dateObtention || null,
    observations,
  };
}

export default function Ajouter({ onClose }) {
  const [formData, setFormData] = useState(initialFormData);
  const [isDirty, setIsDirty] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [apiError, setApiError] = useState(null);

  const updateSection = (section) => (field, value) => {
    setFormData((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    if (!isDirty) setIsDirty(true);
  };

  const updateObservations = (value) => {
    setFormData((prev) => ({ ...prev, observations: value }));
    if (!isDirty) setIsDirty(true);
  };

  const handleAnnulerClick = () => (isDirty ? setConfirmAction("cancel") : onClose());
  const handleEnregistrerClick = () => setConfirmAction("save");
  const confirmCancel = () => { setConfirmAction(null); onClose(); };

  const confirmSave = async () => {
    setConfirmAction(null);
    setIsSaving(true);
    setApiError(null);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(buildPayload(formData)),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        if (res.status === 422 && errBody.errors) {
          throw new Error(Object.values(errBody.errors).flat().join(" ") || "Données invalides.");
        }
        throw new Error(errBody.message || `Erreur serveur (${res.status})`);
      }
      onClose();
    } catch (err) {
      setApiError(err.message || "Impossible d'enregistrer l'agent.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <InformationsGeographiques value={formData.geographique} onChange={updateSection("geographique")} />
      <InformationsPersonnelles value={formData.personnelles} onChange={updateSection("personnelles")} />

      <section className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-emerald-600" />
          Carrière
        </h2>
        <div className="space-y-5">
          <InformationsAdministratives value={formData.administratives} onChange={updateSection("administratives")} />
          <InformationsProfessionnelles value={formData.professionnelles} onChange={updateSection("professionnelles")} />
        </div>
      </section>

      <Observations value={formData.observations} onChange={updateObservations} />

      {apiError && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 text-xs font-medium">
          {apiError}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={handleAnnulerClick}
          disabled={isSaving}
          className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
        >
          Annuler
        </button>
        <button
          onClick={handleEnregistrerClick}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving && <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
          {isSaving ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>

      {confirmAction && (
        <ConfirmModal
          type={confirmAction}
          onCancel={() => setConfirmAction(null)}
          onConfirm={confirmAction === "cancel" ? confirmCancel : confirmSave}
        />
      )}
    </div>
  );
}

function ConfirmModal({ type, onCancel, onConfirm }) {
  const isCancel = type === "cancel";
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4" onClick={onCancel}>
      <div
        className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4 border border-gray-200 dark:border-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${isCancel ? "bg-red-50 dark:bg-red-500/10" : "bg-emerald-50 dark:bg-emerald-500/10"}`}>
            {isCancel ? (
              <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
          </div>
          <div className="flex-1 pt-0.5">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-0.5">
              {isCancel ? "Annuler la saisie ?" : "Confirmer l'enregistrement"}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              {isCancel
                ? "Des informations ont déjà été renseignées. Si vous continuez, elles seront définitivement perdues."
                : "Vérifiez que toutes les informations saisies sont correctes avant de les enregistrer."}
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Retour
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-white text-sm font-semibold transition-colors ${
              isCancel ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {isCancel ? "Oui, annuler" : "Oui, enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}