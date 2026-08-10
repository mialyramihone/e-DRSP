import React, { useMemo, useState } from "react";
import {
  FaUser,
  FaBriefcase,
  FaShieldAlt,
  FaFileAlt,
  FaUsers,
  FaStamp,
  FaExclamationCircle,
} from "react-icons/fa";
import {
  CADRES,
  ECHELLES,
  CLASSES,
  MODES_RECRUTEMENT,
  STATUTS_ACTUELS,
  DOCUMENTS_REQUIS,
  calcAge,
  calcAnciennete,
  inputCls,
  TextInput,
  SelectInput,
  Field,
  Section,
  CheckRow,
} from "./components/Shared";

const emptyRecord = {
  nom: "",
  prenom: "",
  cin: "",
  dateNaissance: "",
  lieuNaissance: "",
  sexe: "",
  nationalite: "Malagasy",
  adresse: "",
  telephone: "",
  email: "",
  statutActuel: STATUTS_ACTUELS[0],
  serviceActuel: "",
  datePriseService: "",
  diplomeTitre: "",
  droitsCiviques: false,
  situationServiceNational: false,
  aptitudePhysique: false,
  casierJudiciaire: false,
  modeRecrutement: "integration",
  corpsVise: "",
  cadre: "A",
  echelle: "1",
  classe: CLASSES[0],
  echelon: "1",
  serviceAffectation: "",
  posteBudgetaireDisponible: "",
  besoinDepartement: "",
  soumisAStage: true,
  documents: {},
  avisCAP: "",
  dateAvisCAP: "",
  observationsCAP: "",
  numeroArrete: "",
  dateArrete: "",
  autoriteSignataire: "",
  dateEffet: "",
  statutDossier: "en_attente",
};

export default function IntegrationAjout({
  initialData,
  mode = "create",
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({ ...emptyRecord, ...initialData });
  const [errors, setErrors] = useState([]);

  const age = useMemo(() => calcAge(form.dateNaissance), [form.dateNaissance]);
  const anciennete = useMemo(
    () => calcAnciennete(form.datePriseService),
    [form.datePriseService]
  );
  const ageEligible = age === null ? null : age >= 18 && age <= 45;

  const update = (key) => (e) => {
    const value =
      e && e.target
        ? e.target.type === "checkbox"
          ? e.target.checked
          : e.target.value
        : e;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const toggleDoc = (name) =>
    setForm((f) => ({
      ...f,
      documents: { ...f.documents, [name]: !f.documents[name] },
    }));

  function validate() {
    const errs = [];
    if (!form.nom || !form.prenom) errs.push("Nom et prénom sont obligatoires.");
    if (!form.cin) errs.push("Le numéro de CIN est obligatoire.");
    if (!form.dateNaissance) errs.push("La date de naissance est obligatoire.");
    if (form.nationalite.trim().toLowerCase() !== "malagasy")
      errs.push("Art. 17 : le candidat doit être de nationalité Malagasy.");
    if (!form.droitsCiviques)
      errs.push("Art. 17 : la jouissance des droits civiques doit être confirmée.");
    if (!form.situationServiceNational)
      errs.push("Art. 17 : la situation régulière vis-à-vis du service national doit être confirmée.");
    if (!form.aptitudePhysique)
      errs.push("Art. 17 : l'aptitude physique et médicale doit être confirmée.");
    if (!form.datePriseService)
      errs.push("La date de prise de service actuelle est obligatoire.");
    if (!form.posteBudgetaireDisponible)
      errs.push("Art. 18/20 : la disponibilité d'un poste budgétaire doit être précisée.");
    if (!form.serviceAffectation)
      errs.push("Le service d'affectation visé est obligatoire.");
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (errs.length === 0) {
      onSubmit({
        ...form,
        dateCreation: form.dateCreation || new Date().toISOString().slice(0, 10),
      });
    }
  }

  return (
    <div className="space-y-6">
      {errors.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <FaExclamationCircle className="text-amber-600 mt-0.5 shrink-0" size={20} />
          <div>
            <p className="font-medium text-amber-900">
              Veuillez corriger les points suivants :
            </p>
            <ul className="mt-1.5 list-disc list-inside text-sm text-amber-800 space-y-0.5">
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Section icon={FaUser} title="Identification de l'agent">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nom" required>
              <TextInput value={form.nom} onChange={update("nom")} placeholder="RAKOTO" />
            </Field>
            <Field label="Prénom(s)" required>
              <TextInput value={form.prenom} onChange={update("prenom")} placeholder="Jean" />
            </Field>
            <Field label="N° CIN" required>
              <TextInput value={form.cin} onChange={update("cin")} placeholder="101 234 567 890" />
            </Field>
            <Field label="Sexe" required>
              <SelectInput value={form.sexe} onChange={update("sexe")}>
                <option value="">Sélectionner…</option>
                <option value="M">Masculin</option>
                <option value="F">Féminin</option>
              </SelectInput>
            </Field>
            <Field
              label="Date de naissance"
              required
              hint={
                age !== null
                  ? `${age} ans — condition d'âge 18-45 ans : ${
                      ageEligible ? "respectée" : "non respectée"
                    }`
                  : " entre 18 et 45 ans au 1er janvier de l'année de recrutement"
              }
            >
              <TextInput type="date" value={form.dateNaissance} onChange={update("dateNaissance")} />
            </Field>
            <Field label="Lieu de naissance">
              <TextInput value={form.lieuNaissance} onChange={update("lieuNaissance")} placeholder="Fianarantsoa" />
            </Field>
            <Field label="Nationalité" required hint=" nationalité Malagasy exigée">
              <TextInput value={form.nationalite} onChange={update("nationalite")} />
            </Field>
            <Field label="Téléphone">
              <TextInput value={form.telephone} onChange={update("telephone")} placeholder="034 00 000 00" />
            </Field>
            <Field label="Email">
              <TextInput type="email" value={form.email} onChange={update("email")} placeholder="nom@drsp-hautematsiatra.mg" />
            </Field>
            <Field label="Adresse">
              <TextInput value={form.adresse} onChange={update("adresse")} placeholder="Lot II A 12, Fianarantsoa" />
            </Field>
          </div>
        </Section>

        <Section icon={FaBriefcase} title="Situation professionnelle actuelle" subtitle="Art. 18, 19">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Statut actuel" required>
              <SelectInput value={form.statutActuel} onChange={update("statutActuel")}>
                {STATUTS_ACTUELS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Service / département actuel">
              <TextInput value={form.serviceActuel} onChange={update("serviceActuel")} placeholder="DRSP Haute Matsiatra - Service X" />
            </Field>
            <Field
              label="Date de prise de service"
              required
              hint={
                anciennete !== null
                  ? `Ancienneté estimée : ${anciennete} an(s) - 6 ans requis pour un ANE candidat à un concours professionnel`
                  : "Sert au calcul de l'ancienneté"
              }
            >
              <TextInput type="date" value={form.datePriseService} onChange={update("datePriseService")} />
            </Field>
            <Field label="Diplôme(s) / titre(s) détenu(s)">
              <TextInput value={form.diplomeTitre} onChange={update("diplomeTitre")} placeholder="ex. Licence en Santé Publique" />
            </Field>
          </div>
        </Section>

        <Section icon={FaShieldAlt} title="Conditions d'éligibilité" subtitle="Art. 17">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CheckRow checked={form.droitsCiviques} onChange={update("droitsCiviques")} label="Jouit de ses droits civiques"  />
            <CheckRow checked={form.situationServiceNational} onChange={update("situationServiceNational")} label="Situation régulière vis-à-vis du service national" />
            <CheckRow checked={form.aptitudePhysique} onChange={update("aptitudePhysique")} label="Reconnu apte physiquement et médicalement" />
            <CheckRow checked={form.casierJudiciaire} onChange={update("casierJudiciaire")} label="Casier judiciaire vierge / conforme" articleRef="Pièce justificative jointe" />
          </div>
        </Section>

        <Section icon={FaUsers} title="Poste et affectation visés" subtitle="Art. 3, 18, 20">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Mode de recrutement" required>
              <SelectInput value={form.modeRecrutement} onChange={update("modeRecrutement")}>
                {MODES_RECRUTEMENT.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Corps de fonctionnaires visé" required>
              <TextInput value={form.corpsVise} onChange={update("corpsVise")} placeholder="ex. Corps des Techniciens de la Santé" />
            </Field>
            <Field label="Cadre" required hint="Art. 3 : A > B > C > D">
              <SelectInput value={form.cadre} onChange={update("cadre")}>
                {CADRES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Échelle" required>
              <SelectInput value={form.echelle} onChange={update("echelle")}>
                {ECHELLES.map((e) => (
                  <option key={e} value={e}>Échelle {e}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Classe" hint="Art. 46">
              <SelectInput value={form.classe} onChange={update("classe")}>
                {CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Échelon">
              <TextInput value={form.echelon} onChange={update("echelon")} placeholder="1" />
            </Field>
            <Field label="Service d'affectation demandé" required>
              <TextInput value={form.serviceAffectation} onChange={update("serviceAffectation")} placeholder="ex. SDSP Fianarantsoa I" />
            </Field>
            <Field
              label="Poste budgétaire disponible ?"
              required
              hint=" l'intégration dépend de la disponibilité de poste budgétaire ;  toute nomination doit correspondre à une vacance d'emploi"
            >
              <SelectInput value={form.posteBudgetaireDisponible} onChange={update("posteBudgetaireDisponible")}>
                <option value="">Sélectionner…</option>
                <option value="oui">Oui, poste vacant confirmé</option>
                <option value="non">Non, à confirmer</option>
              </SelectInput>
            </Field>
            <Field label="Besoin exprimé par le département employeur" hint="Art. 18">
              <TextInput value={form.besoinDepartement} onChange={update("besoinDepartement")} placeholder="ex. Renforcement effectif service X" />
            </Field>
          </div>

          <label className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              checked={form.soumisAStage}
              onChange={update("soumisAStage")}
              className="h-4 w-4 rounded border-gray-300 text-green-700 focus:ring-green-500"
            />
            <span className="text-sm text-gray-700">
              Soumis à un stage probatoire d'un an avant titularisation
              
            </span>
          </label>
        </Section>

        <Section icon={FaFileAlt} title="Documents justificatifs" >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DOCUMENTS_REQUIS.map((doc) => (
              <label key={doc} className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3">
                <span className="text-sm text-gray-700">{doc}</span>
                <input
                  type="checkbox"
                  checked={!!form.documents[doc]}
                  onChange={() => toggleDoc(doc)}
                  className="h-4 w-4 rounded border-gray-300 text-green-700 focus:ring-green-500"
                />
              </label>
            ))}
          </div>
        </Section>

        <Section icon={FaUsers} title="Avis de la Commission Administrative Paritaire" subtitle="Art. 39">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Avis de la CAP">
              <SelectInput value={form.avisCAP} onChange={update("avisCAP")}>
                <option value="">En attente</option>
                <option value="favorable">Favorable</option>
                <option value="defavorable">Défavorable</option>
              </SelectInput>
            </Field>
            <Field label="Date de l'avis">
              <TextInput type="date" value={form.dateAvisCAP} onChange={update("dateAvisCAP")} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Observations">
                <textarea
                  value={form.observationsCAP}
                  onChange={update("observationsCAP")}
                  rows={3}
                  className={inputCls}
                  placeholder="Commentaires de la Commission Administrative Paritaire…"
                />
              </Field>
            </div>
          </div>
        </Section>

        <Section icon={FaStamp} title="Décision d'intégration" subtitle="Autorité investie du pouvoir de nomination">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="N° d'arrêté">
              <TextInput value={form.numeroArrete} onChange={update("numeroArrete")} placeholder="ex. 2026-045/DRSP-HM" />
            </Field>
            <Field label="Date de l'arrêté">
              <TextInput type="date" value={form.dateArrete} onChange={update("dateArrete")} />
            </Field>
            <Field label="Autorité signataire">
              <TextInput value={form.autoriteSignataire} onChange={update("autoriteSignataire")} placeholder="ex. Directeur Régional de la Santé Publique" />
            </Field>
            <Field label="Date d'effet (prise de service)" hint="Art. 23 : effet à compter de la date de prise de service">
              <TextInput type="date" value={form.dateEffet} onChange={update("dateEffet")} />
            </Field>
          </div>
        </Section>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pb-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-green-800 transition"
          >
            {mode === "edit" ? "Enregistrer les modifications" : "Soumettre la demande d'intégration"}
          </button>
        </div>
      </form>
    </div>
  );
}