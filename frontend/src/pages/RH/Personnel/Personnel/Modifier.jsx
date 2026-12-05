
import { useEffect, useState } from "react";
import { FaTimes, FaUserTie } from "react-icons/fa";

import api from "../../../../lib/api";

import InformationsGeographiques from "../components/InformationsGeographiques";
import InformationsPersonnelles from "../components/InformationsPersonnelles";
import InformationsAdministratives from "../components/InformationsAdministratives";
import InformationsProfessionnelles from "../components/InformationsProfessionnelles";
import Observations from "../components/Observations";

const initialFormData = {
  geographique: {
    region: "HAUTE MATSIATRA",
    district: "",
    commune: "",
    nomFS: "",
    typeFS: "",
    service: "",
  },
  personnelles: {
    nom: "",
    prenom: "",
    genre: "",
    dateNaissance: "",
    lieuNaissance: "",
    nationalite: "Malagasy",
    situationMatrimoniale: "",
    adresse: "",
    telephone: "",
    email: "",
    cinNumero: "",
    cinDate: "",
    cinLieu: "",
    aDuplicata: false,
    duplicataNumero: "",
    duplicataDate: "",
    duplicataLieu: "",
  },
  administratives: {
    matricule: "",
    statut: "",
    corps: "",
    dateEntreeAdmin: "",
  },
  professionnelles: {
    categorieFonction: "",
    specialite: "",
    fonction: "",
    categorie: "",
    classe: "",
    echelon: "",
    dateEffet: "",
    dateComplementaire: "",
    derniereDistinction: "",
    dateObtention: "",
  },
  observations: "",
};

function buildPayload(formData) {
  const {
    geographique: g,
    personnelles: p,
    administratives: a,
    professionnelles: pr,
    observations,
  } = formData;

  return {
    region: g.region,
    district: g.district,
    commune: g.commune,
    nom_formation_sanitaire: g.nomFS,
    type_formation_sanitaire: g.typeFS,
    service: g.service,

    nom: p.nom,
    prenom: p.prenom,
    genre: p.genre,
    date_naissance: p.dateNaissance || null,
    lieu_naissance: p.lieuNaissance,
    nationalite: p.nationalite,
    situation_matrimoniale: p.situationMatrimoniale,
    adresse: p.adresse,
    telephone: p.telephone,
    email: p.email,
    cin_numero: p.cinNumero.replace(/\s/g, ""),
    cin_date: p.cinDate || null,
    cin_lieu: p.cinLieu,
    cin_duplicata: p.aDuplicata,
    duplicata_numero: p.aDuplicata
      ? p.duplicataNumero.replace(/\s/g, "")
      : null,
    duplicata_date: p.aDuplicata ? p.duplicataDate || null : null,
    duplicata_lieu: p.aDuplicata ? p.duplicataLieu : null,

    matricule: a.matricule,
    statut_administratif: a.statut,
    corps: a.corps,
    date_entree_administration: a.dateEntreeAdmin || null,

    categorie_fonction: pr.categorieFonction,
    specialite: pr.specialite,
    fonction: pr.fonction,
    categorie: pr.categorie,
    classe: pr.classe,
    echelon: pr.echelon,
    date_effet: pr.dateEffet || null,
    date_complementaire: pr.dateComplementaire || null,
    derniere_distinction: pr.derniereDistinction,
    date_obtention: pr.dateObtention || null,

    observations,
  };
}

export default function Modifier({ id, onClose, onRefresh }) {
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    chargerAgent();
  }, [id]);

  const chargerAgent = async () => {
    try {
      setLoading(true);
      setApiError(null);

      const { data: json } = await api.get(`/agents/${id}`);
      const agent = json.data ?? json;

      setFormData({
        geographique: {
          region: agent.region || "HAUTE MATSIATRA",
          district: agent.district || "",
          commune: agent.commune || "",
          nomFS:
            agent.nom_formation_sanitaire ||
            agent.nomFormationSanitaire ||
            "",
          typeFS:
            agent.type_formation_sanitaire ||
            agent.typeFormationSanitaire ||
            "",
          service: agent.service || "",
        },

        personnelles: {
          nom: agent.nom || "",
          prenom: agent.prenom || "",
          genre: agent.genre || "",
          dateNaissance:
            agent.date_naissance || agent.dateNaissance || "",
          lieuNaissance:
            agent.lieu_naissance || agent.lieuNaissance || "",
          nationalite: agent.nationalite || "Malagasy",
          situationMatrimoniale:
            agent.situation_matrimoniale ||
            agent.situationMatrimoniale ||
            "",
          adresse: agent.adresse || "",
          telephone: agent.telephone || "",
          email: agent.email || "",
          cinNumero: agent.cin_numero || agent.cinNumero || "",
          cinDate: agent.cin_date || agent.cinDate || "",
          cinLieu: agent.cin_lieu || agent.cinLieu || "",
          aDuplicata:
            agent.cin_duplicata || agent.cinDuplicata || false,
          duplicataNumero:
            agent.duplicata_numero || agent.duplicataNumero || "",
          duplicataDate:
            agent.duplicata_date || agent.duplicataDate || "",
          duplicataLieu:
            agent.duplicata_lieu || agent.duplicataLieu || "",
        },

        administratives: {
          matricule: agent.matricule || "",
          statut:
            agent.statut_administratif ||
            agent.statutAdministratif ||
            "",
          corps: agent.corps || "",
          dateEntreeAdmin:
            agent.date_entree_administration ||
            agent.dateEntreeAdmin ||
            "",
        },

        professionnelles: {
          categorieFonction:
            agent.categorie_fonction ||
            agent.categorieFonction ||
            "",
          specialite: agent.specialite || "",
          fonction: agent.fonction || "",
          categorie: agent.categorie || "",
          classe: agent.classe || "",
          echelon: agent.echelon || "",
          dateEffet: agent.date_effet || agent.dateEffet || "",
          dateComplementaire:
            agent.date_complementaire ||
            agent.dateComplementaire ||
            "",
          derniereDistinction:
            agent.derniere_distinction ||
            agent.derniereDistinction ||
            "",
          dateObtention:
            agent.date_obtention || agent.dateObtention || "",
        },

        observations: agent.observations || "",
      });

      setIsDirty(false);
    } catch (e) {
      console.error("Erreur chargement agent :", e);
      setApiError(
        e.response?.data?.message ||
        "Erreur de chargement des données."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateSection = (section) => (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));

    if (!isDirty) setIsDirty(true);
  };

  const updateObservations = (value) => {
    setFormData((prev) => ({
      ...prev,
      observations: value,
    }));

    if (!isDirty) setIsDirty(true);
  };

  const handleAnnulerClick = () =>
    isDirty ? setConfirmAction("cancel") : onClose();

  const handleEnregistrerClick = () =>
    setConfirmAction("save");

  const confirmCancel = () => {
    setConfirmAction(null);
    onClose();
  };

  const confirmSave = async () => {
    setConfirmAction(null);
    setIsSaving(true);
    setApiError(null);

    try {
      await api.put(`/agents/${id}`, buildPayload(formData));

      if (onRefresh) await onRefresh();

      onClose();
    } catch (err) {
      console.error("Erreur modification agent :", err);

      const errors = err.response?.data?.errors;

      if (err.response?.status === 422 && errors) {
        setApiError(
          Object.values(errors).flat().join(" ") ||
          "Données invalides."
        );
      } else {
        setApiError(
          err.response?.data?.message ||
          "Impossible d'enregistrer l'agent."
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-5xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
              <div className="w-32 h-4 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
            </div>
            <div className="w-7 h-7 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
          </div>

          <div className="p-5 space-y-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="rounded-lg border border-gray-200 dark:border-gray-800 p-4 space-y-3">
                <div className="w-24 h-3 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Array.from({ length: 6 }).map((_, f) => (
                    <div key={f} className="space-y-1.5">
                      <div className="w-16 h-2 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                      <div className="h-9 rounded-md bg-gray-100 dark:bg-gray-800 animate-pulse" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
              <FaUserTie className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Modifier l'agent
            </h2>
          </div>

          <button
            onClick={handleAnnulerClick}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <FaTimes className="w-3 h-3" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <div className="space-y-5">
            {apiError && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 text-xs font-medium">
                {apiError}
              </div>
            )}

            <InformationsGeographiques
              value={formData.geographique}
              onChange={updateSection("geographique")}
            />

            <InformationsPersonnelles
              value={formData.personnelles}
              onChange={updateSection("personnelles")}
            />

            <section className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-emerald-600" />
                Carrière
              </h2>

              <div className="space-y-5">
                <InformationsAdministratives
                  value={formData.administratives}
                  onChange={updateSection("administratives")}
                />

                <InformationsProfessionnelles
                  value={formData.professionnelles}
                  onChange={updateSection("professionnelles")}
                />
              </div>
            </section>

            <Observations
              value={formData.observations}
              onChange={updateObservations}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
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
                {isSaving && (
                  <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}
                {isSaving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {confirmAction && (
        <ConfirmModal
          type={confirmAction}
          onCancel={() => setConfirmAction(null)}
          onConfirm={
            confirmAction === "cancel"
              ? confirmCancel
              : confirmSave
          }
        />
      )}
    </div>
  );
}

function ConfirmModal({ type, onCancel, onConfirm }) {
  const isCancel = type === "cancel";

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60"
      onClick={onCancel}
    >
      <div
        className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden border border-gray-200 dark:border-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`h-1 ${isCancel ? "bg-red-500" : "bg-emerald-600"}`} />

        <div className="p-5">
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
                {isCancel
                  ? "Quitter sans enregistrer ?"
                  : "Confirmer l'enregistrement"}
              </h3>

              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                {isCancel
                  ? "Des modifications ont été apportées. Si vous continuez, elles seront définitivement perdues."
                  : "Vérifiez que toutes les informations saisies sont correctes avant de les enregistrer."}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Retour
            </button>

            <button
              onClick={onConfirm}
              className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors ${
                isCancel
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {isCancel ? "Oui, quitter" : "Oui, enregistrer"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
