import React, { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

// ---------------------------------------------------------------------------
// Référentiels tirés de la Loi n°2003-011 portant Statut Général des
// Fonctionnaires (Madagascar)
// ---------------------------------------------------------------------------
export const CADRES = [
  { value: "A", label: "Cadre A" },
  { value: "B", label: "Cadre B" },
  { value: "C", label: "Cadre C" },
  { value: "D", label: "Cadre D" },
]; // Art. 3 : classement hiérarchique décroissant A > B > C > D

export const ECHELLES = ["1", "2", "3", "4"]; // Art. 3

export const CLASSES = [
  "2e classe",
  "1re classe",
  "Principalat",
  "Classe exceptionnelle",
]; // Art. 46

export const MODES_RECRUTEMENT = [
  { value: "integration", label: "Intégration (agent non encadré)" },
  { value: "concours_direct", label: "Concours direct" },
  { value: "concours_professionnel", label: "Concours professionnel" },
  { value: "sur_titre", label: "Sur titre" },
]; // Art. 18

export const STATUTS_ACTUELS = [
  "Agent non encadré (ANE)",
  "Contractuel de l'Administration",
  "Fonctionnaire boursier (stage extérieur ≥ 6 mois)",
];

export const DOCUMENTS_REQUIS = [
  "Copie de la CIN",
  "Copie du/des diplôme(s) ou titre(s) requis",
  "Certificat médical d'aptitude",
  "Extrait de casier judiciaire (bulletin n°3)",
  "Attestation de situation vis-à-vis du service national",
  "Certificat de travail / attestation de service (agent non encadré)",
  "Curriculum vitae",
];

export const STATUTS_DOSSIER = {
  en_attente: { label: "En attente", color: "bg-gray-100 text-gray-700" },
  avis_cap: { label: "Avis CAP en cours", color: "bg-amber-100 text-amber-800" },
  favorable: { label: "Avis favorable", color: "bg-blue-100 text-blue-800" },
  integre: { label: "Intégré", color: "bg-green-100 text-green-800" },
  rejete: { label: "Rejeté", color: "bg-red-100 text-red-700" },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
export function calcAge(dateNaissance) {
  if (!dateNaissance) return null;
  const d = new Date(dateNaissance);
  if (Number.isNaN(d.getTime())) return null;
  const diff = Date.now() - d.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

export function calcAnciennete(datePriseService) {
  if (!datePriseService) return null;
  const d = new Date(datePriseService);
  if (Number.isNaN(d.getTime())) return null;
  const diffMs = Date.now() - d.getTime();
  const years = diffMs / (1000 * 60 * 60 * 24 * 365.25);
  return Math.floor(years * 10) / 10;
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function nextId(records) {
  return records.length
    ? Math.max(...records.map((r) => r.id)) + 1
    : 1;
}

// ---------------------------------------------------------------------------
// Données de démonstration (à remplacer par un appel à l'API Laravel,
// ex. GET /api/integrations)
// ---------------------------------------------------------------------------
export const initialRecords = [
  {
    id: 1,
    nom: "RAKOTO",
    prenom: "Hery",
    cin: "101 234 567 890",
    dateNaissance: "1994-03-12",
    lieuNaissance: "Fianarantsoa",
    sexe: "M",
    nationalite: "Malagasy",
    adresse: "Lot II A 12, Fianarantsoa",
    telephone: "034 00 000 01",
    email: "hery.rakoto@drsp-hautematsiatra.mg",
    statutActuel: "Agent non encadré (ANE)",
    serviceActuel: "DRSP Haute Matsiatra - Service des Statistiques",
    datePriseService: "2019-06-01",
    diplomeTitre: "Licence en Santé Publique",
    droitsCiviques: true,
    situationServiceNational: true,
    aptitudePhysique: true,
    casierJudiciaire: true,
    modeRecrutement: "integration",
    corpsVise: "Corps des Techniciens de la Santé",
    cadre: "B",
    echelle: "2",
    classe: "1re classe",
    echelon: "2",
    serviceAffectation: "SDSP Fianarantsoa I",
    posteBudgetaireDisponible: "oui",
    besoinDepartement: "Renforcement effectif service statistiques",
    soumisAStage: true,
    documents: {
      "Copie de la CIN": true,
      "Copie du/des diplôme(s) ou titre(s) requis": true,
      "Certificat médical d'aptitude": true,
      "Extrait de casier judiciaire (bulletin n°3)": false,
      "Attestation de situation vis-à-vis du service national": true,
      "Certificat de travail / attestation de service (agent non encadré)": true,
      "Curriculum vitae": true,
    },
    avisCAP: "favorable",
    dateAvisCAP: "2026-05-14",
    observationsCAP: "Dossier complet, profil conforme au poste.",
    numeroArrete: "",
    dateArrete: "",
    autoriteSignataire: "",
    dateEffet: "",
    statutDossier: "favorable",
    dateCreation: "2026-04-02",
  },
  {
    id: 2,
    nom: "RASOA",
    prenom: "Voahangy",
    cin: "101 987 654 321",
    dateNaissance: "1990-11-05",
    lieuNaissance: "Ambalavao",
    sexe: "F",
    nationalite: "Malagasy",
    adresse: "Ambalavao, Haute Matsiatra",
    telephone: "033 00 000 02",
    email: "voahangy.rasoa@drsp-hautematsiatra.mg",
    statutActuel: "Contractuel de l'Administration",
    serviceActuel: "SDSP Ambalavao",
    datePriseService: "2021-02-15",
    diplomeTitre: "Diplôme d'Etat d'Infirmier",
    droitsCiviques: true,
    situationServiceNational: true,
    aptitudePhysique: true,
    casierJudiciaire: true,
    modeRecrutement: "integration",
    corpsVise: "Corps Paramédical",
    cadre: "C",
    echelle: "1",
    classe: "2e classe",
    echelon: "1",
    serviceAffectation: "SDSP Ambalavao",
    posteBudgetaireDisponible: "non",
    besoinDepartement: "En attente de vacance de poste",
    soumisAStage: true,
    documents: {
      "Copie de la CIN": true,
      "Copie du/des diplôme(s) ou titre(s) requis": true,
      "Certificat médical d'aptitude": false,
      "Extrait de casier judiciaire (bulletin n°3)": false,
      "Attestation de situation vis-à-vis du service national": false,
      "Certificat de travail / attestation de service (agent non encadré)": true,
      "Curriculum vitae": true,
    },
    avisCAP: "",
    dateAvisCAP: "",
    observationsCAP: "",
    numeroArrete: "",
    dateArrete: "",
    autoriteSignataire: "",
    dateEffet: "",
    statutDossier: "en_attente",
    dateCreation: "2026-06-10",
  },
];

// ---------------------------------------------------------------------------
// Petits composants de présentation réutilisés par Ajout / Detail
// ---------------------------------------------------------------------------
export const inputCls =
  "w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100";
export const selectCls = inputCls + " bg-white";

export function TextInput(props) {
  return <input {...props} className={inputCls} />;
}

export function SelectInput({ children, ...props }) {
  return (
    <select {...props} className={selectCls}>
      {children}
    </select>
  );
}

export function Field({ label, required, hint, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-green-700 ml-0.5">*</span>}
      </span>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </label>
  );
}

export function Section({ icon: Icon, title, subtitle, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="  w-full items-center justify-between text-left"
      >
        <div className="  items-center gap-3">
          <span className="  h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-800">
            <Icon size={20} />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-green-900">{title}</h2>
            {subtitle && (
              <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        {open ? (
          <FaChevronUp className="text-gray-400" size={20} />
        ) : (
          <FaChevronDown className="text-gray-400" size={20} />
        )}
      </button>
      {open && <div className="mt-6 space-y-5">{children}</div>}
    </div>
  );
}

export function CheckRow({ checked, onChange, label, articleRef }) {
  return (
    <label className="  items-start gap-3 rounded-xl border border-gray-100 p-3 cursor-pointer hover:bg-green-50/50 transition">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-700 focus:ring-green-500"
      />
      <span className="text-sm text-gray-700">
        {label}
        {articleRef && (
          <span className="block text-xs text-gray-400 mt-0.5">
            {articleRef}
          </span>
        )}
      </span>
    </label>
  );
}

export function Badge({ statutDossier }) {
  const info = STATUTS_DOSSIER[statutDossier] || STATUTS_DOSSIER.en_attente;
  return (
    <span
      className={`inline-  items-center rounded-full px-2.5 py-1 text-xs font-medium ${info.color}`}
    >
      {info.label}
    </span>
  );
}