import React from "react";
import {
  FaArrowLeft,
  FaEdit,
  FaUser,
  FaBriefcase,
  FaShieldAlt,
  FaFileAlt,
  FaUsers,
  FaStamp,
  FaCheck,
  FaTimes,
} from "react-icons/fa";
import {
  CADRES,
  DOCUMENTS_REQUIS,
  Badge,
  formatDate,
  calcAge,
  calcAnciennete,
} from "./Shared";

function Row({ label, value }) {
  return (
    <div className="  items-center justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-800 text-right">
        {value || "—"}
      </span>
    </div>
  );
}

function Block({ icon: Icon, title, children }) {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <div className="  items-center gap-3 mb-4">
        <span className="  h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-800">
          <Icon size={20} />
        </span>
        <h2 className="text-lg font-semibold text-green-900">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default function IntegrationDetail({ record, onBack, onEdit, onChangeStatut }) {
  if (!record) return null;

  const age = calcAge(record.dateNaissance);
  const anciennete = calcAnciennete(record.datePriseService);
  const cadreLabel =
    CADRES.find((c) => c.value === record.cadre)?.label || record.cadre;

  const conditions = [
    ["Nationalité Malagasy", record.nationalite?.trim().toLowerCase() === "malagasy"],
    ["Droits civiques", record.droitsCiviques],
    ["Service national régularisé", record.situationServiceNational],
    ["Aptitude physique et médicale", record.aptitudePhysique],
    ["Casier judiciaire conforme", record.casierJudiciaire],
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow p-6">
        <div className="  items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-  items-center gap-1.5 text-sm text-gray-500 hover:text-green-800 transition"
          >
            <FaArrowLeft size={16} />
            Retour à la liste
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="inline-  items-center gap-1.5 rounded-xl border border-green-200 px-3.5 py-2 text-sm font-medium text-green-800 hover:bg-green-50 transition"
          >
            <FaEdit size={14} />
            Modifier
          </button>
        </div>

        <div className="mt-5    -col sm: -row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-green-900">
              {record.nom} {record.prenom}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {record.corpsVise || "Corps non précisé"} · {cadreLabel}, échelle {record.echelle}
            </p>
          </div>
          <Badge statutDossier={record.statutDossier} />
        </div>

        {onChangeStatut && (
          <div className="mt-5    -wrap gap-2">
            <button
              type="button"
              onClick={() => onChangeStatut(record.id, "favorable")}
              className="inline-  items-center gap-1.5 rounded-xl bg-blue-50 text-blue-800 px-3.5 py-2 text-xs font-medium hover:bg-blue-100 transition"
            >
              <FaCheck size={14} /> Marquer avis favorable
            </button>
            <button
              type="button"
              onClick={() => onChangeStatut(record.id, "integre")}
              className="inline-  items-center gap-1.5 rounded-xl bg-green-50 text-green-800 px-3.5 py-2 text-xs font-medium hover:bg-green-100 transition"
            >
              <FaCheck size={14} /> Confirmer l'intégration
            </button>
            <button
              type="button"
              onClick={() => onChangeStatut(record.id, "rejete")}
              className="inline-  items-center gap-1.5 rounded-xl bg-red-50 text-red-700 px-3.5 py-2 text-xs font-medium hover:bg-red-100 transition"
            >
              <FaTimes size={14} /> Rejeter le dossier
            </button>
          </div>
        )}
      </div>

      <Block icon={FaUser} title="Identification de l'agent">
        <Row label="CIN" value={record.cin} />
        <Row label="Sexe" value={record.sexe === "M" ? "Masculin" : record.sexe === "F" ? "Féminin" : "—"} />
        <Row label="Date de naissance" value={`${formatDate(record.dateNaissance)}${age !== null ? ` (${age} ans)` : ""}`} />
        <Row label="Lieu de naissance" value={record.lieuNaissance} />
        <Row label="Nationalité" value={record.nationalite} />
        <Row label="Téléphone" value={record.telephone} />
        <Row label="Email" value={record.email} />
        <Row label="Adresse" value={record.adresse} />
      </Block>

      <Block icon={FaBriefcase} title="Situation professionnelle actuelle">
        <Row label="Statut actuel" value={record.statutActuel} />
        <Row label="Service actuel" value={record.serviceActuel} />
        <Row
          label="Date de prise de service"
          value={`${formatDate(record.datePriseService)}${anciennete !== null ? ` (${anciennete} an(s) d'ancienneté)` : ""}`}
        />
        <Row label="Diplôme / titre" value={record.diplomeTitre} />
      </Block>

      <Block icon={FaShieldAlt} title="Conditions d'éligibilité">
        {conditions.map(([label, ok]) => (
          <div key={label} className="  items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <span className="text-sm text-gray-500">{label}</span>
            {ok ? (
              <span className="inline-  items-center gap-1 text-sm font-medium text-green-700">
                <FaCheck size={14} /> Conforme
              </span>
            ) : (
              <span className="inline-  items-center gap-1 text-sm font-medium text-red-600">
                <FaTimes size={14} /> À régulariser
              </span>
            )}
          </div>
        ))}
      </Block>

      <Block icon={FaUsers} title="Poste et affectation visés">
        <Row label="Mode de recrutement" value="Intégration (agent non encadré)" />
        <Row label="Corps visé" value={record.corpsVise} />
        <Row label="Cadre / Échelle" value={`${cadreLabel} / Échelle ${record.echelle}`} />
        <Row label="Classe / Échelon" value={`${record.classe} / Échelon ${record.echelon}`} />
        <Row label="Service d'affectation" value={record.serviceAffectation} />
        <Row
          label="Poste budgétaire disponible"
          value={record.posteBudgetaireDisponible === "oui" ? "Oui, confirmé " : "Non / à confirmer"}
        />
        <Row label="Besoin du département" value={record.besoinDepartement} />
        <Row label="Stage probatoire" value={record.soumisAStage ? "Oui, un an" : "Non"} />
      </Block>

      <Block icon={FaFileAlt} title="Documents justificatifs">
        {DOCUMENTS_REQUIS.map((doc) => (
          <div key={doc} className="  items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <span className="text-sm text-gray-600">{doc}</span>
            {record.documents?.[doc] ? (
              <span className="inline-  items-center gap-1 text-sm text-green-700">
                <FaCheck size={14} /> Fourni
              </span>
            ) : (
              <span className="inline-  items-center gap-1 text-sm text-gray-400">
                <FaTimes size={14} /> Manquant
              </span>
            )}
          </div>
        ))}
      </Block>

      <Block icon={FaUsers} title="Avis de la Commission Administrative Paritaire ">
        <Row
          label="Avis"
          value={
            record.avisCAP === "favorable"
              ? "Favorable"
              : record.avisCAP === "defavorable"
              ? "Défavorable"
              : "En attente"
          }
        />
        <Row label="Date de l'avis" value={formatDate(record.dateAvisCAP)} />
        <Row label="Observations" value={record.observationsCAP} />
      </Block>

      <Block icon={FaStamp} title="Décision d'intégration">
        <Row label="N° d'arrêté" value={record.numeroArrete} />
        <Row label="Date de l'arrêté" value={formatDate(record.dateArrete)} />
        <Row label="Autorité signataire" value={record.autoriteSignataire} />
        <Row label="Date d'effet" value={formatDate(record.dateEffet)} />
      </Block>
    </div>
  );
}