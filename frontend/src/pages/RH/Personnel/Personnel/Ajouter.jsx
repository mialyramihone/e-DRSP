import { useState } from "react";
import InformationsGeographiques from "../components/InformationsGeographiques";
import InformationsPersonnelles from "../components/InformationsPersonnelles";
import InformationsAdministratives from "../components/InformationsAdministratives";
import InformationsProfessionnelles from "../components/InformationsProfessionnelles";
import Observations from "../components/Observations";

const API_URL = "http://127.0.0.1:8000/api/agents";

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
    const { geographique: g, personnelles: p, administratives: a, professionnelles: pr, observations } = formData;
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
        duplicata_numero: p.aDuplicata ? p.duplicataNumero.replace(/\s/g, "") : null,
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

export default function Ajouter({ onClose }) {
    const [formData, setFormData] = useState(initialFormData);
    const [isDirty, setIsDirty] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [apiError, setApiError] = useState(null);

    const updateSection = (section) => (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [section]: { ...prev[section], [field]: value },
        }));
        if (!isDirty) setIsDirty(true);
    };

    const updateObservations = (value) => {
        setFormData((prev) => ({ ...prev, observations: value }));
        if (!isDirty) setIsDirty(true);
    };

    const handleAnnulerClick = () => {
        if (isDirty) {
            setConfirmAction("cancel");
        } else {
            onClose();
        }
    };

    const handleEnregistrerClick = () => {
        setConfirmAction("save");
    };

    const confirmCancel = () => {
        setConfirmAction(null);
        onClose();
    };

    const confirmSave = async () => {
        setConfirmAction(null);
        setIsSaving(true);
        setApiError(null);

        try {
            const res = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(buildPayload(formData)),
            });

            if (!res.ok) {
                const errBody = await res.json().catch(() => ({}));
                if (res.status === 422 && errBody.errors) {
                    const messages = Object.values(errBody.errors).flat().join(" ");
                    throw new Error(messages || "Données invalides.");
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
        <div className="space-y-4">
            <InformationsGeographiques
                value={formData.geographique}
                onChange={updateSection("geographique")}
            />

            <InformationsPersonnelles
                value={formData.personnelles}
                onChange={updateSection("personnelles")}
            />

            <section className="bg-white rounded-xl shadow p-4">
                <h2 className="text-base font-bold text-green-900 mb-3">Carrière</h2>
                <div className="space-y-4">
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

            {apiError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-2.5">
                    {apiError}
                </div>
            )}

            <div className="flex justify-end gap-2">
                <button
                    onClick={handleAnnulerClick}
                    disabled={isSaving}
                    className="border border-gray-300 text-gray-700 px-4 py-1.5 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 text-sm"
                >
                    Annuler
                </button>

                <button
                    onClick={handleEnregistrerClick}
                    disabled={isSaving}
                    className="bg-green-900 text-white px-4 py-1.5 rounded-lg hover:bg-green-800 transition-colors disabled:opacity-50 flex items-center gap-1.5 text-sm"
                >
                    {isSaving && (
                        <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    )}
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
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn"
            onClick={onCancel}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-scaleIn"
                onClick={(e) => e.stopPropagation()}
            >
                <div className={`h-1 ${isCancel ? "bg-red-500" : "bg-green-700"}`} />

                <div className="p-5">
                    <div className="flex items-start gap-3">
                        <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${isCancel ? "bg-red-100" : "bg-green-100"}`}>
                            {isCancel ? (
                                <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                                </svg>
                            ) : (
                                <svg className="w-5 h-5 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                        </div>
                        <div className="flex-1 pt-0.5">
                            <h3 className="text-base font-semibold text-gray-900 mb-0.5">
                                {isCancel ? "Annuler la saisie ?" : "Confirmer l'enregistrement"}
                            </h3>
                            <p className="text-xs text-gray-500 leading-relaxed">
                                {isCancel
                                    ? "Des informations ont déjà été renseignées dans ce formulaire. Si vous continuez, elles seront définitivement perdues."
                                    : "Vérifiez que toutes les informations saisies sont correctes avant de les enregistrer."}
                            </p>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                        <button
                            onClick={onCancel}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors"
                        >
                            Retour
                        </button>
                        <button
                            onClick={onConfirm}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-colors ${
                                isCancel
                                    ? "bg-red-600 hover:bg-red-700"
                                    : "bg-green-800 hover:bg-green-900"
                            }`}
                        >
                            {isCancel ? "Oui, annuler" : "Oui, enregistrer"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}