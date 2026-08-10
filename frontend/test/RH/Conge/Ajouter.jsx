import { useState, useEffect, useRef } from "react"
import { TYPES_CONGE, DOMAINES_EDUCATION } from "./constants/typesConge"
import { AGENTS_MOCK } from "./constants/agents"
import { calculerReliquat } from "./utils/conge"

const LIEU_SERVICE_DEFAUT = "En service à la Chefferie de la DRSP Haute Matsiatra"

const inputBase =
  "border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:border-green-900 focus:ring-1 focus:ring-green-900"

export default function Ajouter({ type, onSubmit, onCancel, congesExistants = [] }) {

  const config = TYPES_CONGE[type] || {}
  const estAnnuel = type === "annuel"
  const estMaladie = type === "maladie"
  const estMaternite = type === "maternite"
  const estPaternite = type === "paternite"
  const estHospitalisation = type === "hospitalisation"
  const estEducation = type === "education"
  const estAbsence = type === "absence"

  const [form, setForm] = useState({
    im: "",
    nom: "",
    prenom: "",
    corps: "",
    grade: "",
    lieuService: LIEU_SERVICE_DEFAUT,
    nombreJours: config.dureeFixe || "",
    motif: "",
    lieu: "",
    dateDepart: "",
    dateRepriseService: "",
    avisDirecteur: "En attente",

    // annuel
    auTitreAnnee: new Date().getFullYear(),
    pourEnJouirA: "",
    ancienReliquat: "",
    nouveauReliquat: "",
    interimIM: "",
    interimNom: "",
    interimPrenom: "",
    interimCorpsGrade: "",
    interimFonction: "",

    // maladie
    justificatifMedical: "",

    // maternité
    dateAccouchementPrevue: "",
    certificatGrossesse: "",

    // paternité
    acteNaissance: "",

    // hospitalisation
    personneHospitalisee: "",
    lienParente: "",
    certificatHospitalisation: "",

    // éducation
    domaine: ""
  })

  const [erreurs, setErreurs] = useState({})

  const update = (champ, valeur) => {
    setForm((prev) => ({ ...prev, [champ]: valeur }))
  }

  const selectionnerAgent = (agent) => {
    setForm((prev) => {
      const reliquat = estAnnuel
        ? calculerReliquat(agent, congesExistants, Number(prev.auTitreAnnee)).toFixed(1)
        : prev.ancienReliquat

      return {
        ...prev,
        im: agent.im,
        nom: agent.nom,
        prenom: agent.prenom,
        corps: agent.corps,
        grade: agent.grade,
        ancienReliquat: reliquat
      }
    })
  }

  const selectionnerInterim = (agent) => {
    setForm((prev) => ({
      ...prev,
      interimIM: agent.im,
      interimNom: agent.nom,
      interimPrenom: agent.prenom,
      interimCorpsGrade: `${agent.corps} / ${agent.grade}`
    }))
  }

 useEffect(() => {
    if (config.dureeFixe) {
      update("nombreJours", config.dureeFixe)
    }
  }, [type])

  useEffect(() => {
    if (estAnnuel && form.im) {
      const agent = AGENTS_MOCK.find((a) => a.im === form.im)
      if (agent) {
        const reliquat = calculerReliquat(agent, congesExistants, Number(form.auTitreAnnee))
        update("ancienReliquat", reliquat.toFixed(1))
      }
    }
  }, [form.auTitreAnnee])

  useEffect(() => {
    if (form.dateDepart && form.nombreJours) {
      const depart = new Date(form.dateDepart)
      const jours = parseInt(form.nombreJours, 10)
      if (!isNaN(jours) && jours > 0) {
        const reprise = new Date(depart)
        reprise.setDate(reprise.getDate() + jours)
        update("dateRepriseService", reprise.toISOString().split("T")[0])
      }
    }
  }, [form.dateDepart, form.nombreJours])

  useEffect(() => {
    if (estAnnuel && form.ancienReliquat !== "" && form.nombreJours !== "") {
      const ancien = parseFloat(form.ancienReliquat)
      const pris = parseFloat(form.nombreJours)
      if (!isNaN(ancien) && !isNaN(pris)) {
        const nouveau = Math.max(ancien - pris, 0)
        update("nouveauReliquat", nouveau.toFixed(1))
      }
    }
  }, [form.ancienReliquat, form.nombreJours, estAnnuel])

  const validerFormulaire = () => {
    const err = {}

    if (!form.im.trim()) err.im = "L'IM est requis"
    if (!form.nom.trim()) err.nom = "Le nom est requis (sélectionnez un agent via l'IM)"
    if (!form.prenom.trim()) err.prenom = "Le prénom est requis"
    if (!form.corps.trim()) err.corps = "Le corps est requis"
    if (!form.grade.trim()) err.grade = "Le grade est requis"
    if (!form.nombreJours || parseInt(form.nombreJours, 10) <= 0)
      err.nombreJours = "Nombre de jours invalide"
    if (!form.dateDepart) err.dateDepart = "La date de départ est requise"

    if (estAbsence) {
      if (!form.motif.trim()) err.motif = "Le motif est requis"
      if (!form.lieu.trim()) err.lieu = "Le lieu est requis"
    }

    if (estAnnuel) {
      if (!form.pourEnJouirA.trim()) err.pourEnJouirA = "Lieu de jouissance requis"
      if (parseInt(form.nombreJours, 10) > parseFloat(form.ancienReliquat || 0)) {
        err.nombreJours = "Le nombre de jours dépasse le reliquat disponible pour cette année "
      }
      if (!form.interimIM.trim()) err.interimIM = "IM de l'agent intérimaire requis"
      if (!form.interimNom.trim()) err.interimNom = "Nom de l'agent intérimaire requis (sélectionnez via l'IM)"
      if (!form.interimFonction.trim()) err.interimFonction = "Fonction de l'intérimaire requise"
    }

    if (estMaladie && !form.justificatifMedical.trim())
      err.justificatifMedical = "Certificat médical requis"

    if (estMaternite) {
      if (!form.dateAccouchementPrevue) err.dateAccouchementPrevue = "Date d'accouchement prévue requise"
      if (!form.certificatGrossesse.trim()) err.certificatGrossesse = "Certificat de grossesse requis"
    }

    if (estPaternite && !form.acteNaissance.trim())
      err.acteNaissance = "Acte de naissance requis"

    if (estHospitalisation) {
      if (!form.personneHospitalisee.trim()) err.personneHospitalisee = "Nom de la personne hospitalisée requis"
      if (!form.lienParente) err.lienParente = "Lien de parenté requis (conjoint ou enfant à charge)"
      if (!form.certificatHospitalisation.trim()) err.certificatHospitalisation = "Justificatif d'hospitalisation requis"
    }

    if (estEducation && !form.domaine)
      err.domaine = "Domaine requis (social, civique ou syndical)"

    setErreurs(err)
    return Object.keys(err).length === 0
  }

  const handleSubmit = () => {
    if (!validerFormulaire()) return
    onSubmit(form)
  }

  return (
    <div className="space-y-6">

      <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-xs text-green-800">
        Référence légale : {config.baseLegale} — Loi n°2003-011 portant Statut Général des Fonctionnaires
      </div>

      <section>
        <h3 className="font-semibold text-green-900 mb-3">Identification de l'agent</h3>
        <div className="grid grid-cols-2 gap-4">

          <div className="col-span-2">
            <ComboboxAgent
              label="IM (Immatriculation)"
              value={form.im}
              onChangeText={(val) => update("im", val)}
              onSelectAgent={selectionnerAgent}
              erreur={erreurs.im}
            />
          </div>

          <Champ label="Nom" erreur={erreurs.nom}>
            <input className={`${inputBase} bg-gray-100`} value={form.nom} readOnly
              placeholder="Rempli automatiquement" />
          </Champ>

          <Champ label="Prénom" erreur={erreurs.prenom}>
            <input className={`${inputBase} bg-gray-100`} value={form.prenom} readOnly
              placeholder="Rempli automatiquement" />
          </Champ>

          <Champ label="Corps" erreur={erreurs.corps}>
            <input className={`${inputBase} bg-gray-100`} value={form.corps} readOnly
              placeholder="Rempli automatiquement" />
          </Champ>

          <Champ label="Grade" erreur={erreurs.grade}>
            <input className={`${inputBase} bg-gray-100`} value={form.grade} readOnly
              placeholder="Rempli automatiquement" />
          </Champ>

          <Champ label="Lieu de service">
            <input className={inputBase} value={form.lieuService}
              onChange={(e) => update("lieuService", e.target.value)} />
          </Champ>

        </div>
      </section>

      <section>
        <h3 className="font-semibold text-green-900 mb-3">Détails de la demande</h3>
        <div className="grid grid-cols-2 gap-4">

          <Champ label="Nombre de jours" erreur={erreurs.nombreJours}>
            <input
              type="number"
              min="1"
              className={`${inputBase} ${config.dureeFixe ? "bg-gray-100" : ""}`}
              value={form.nombreJours}
              readOnly={!!config.dureeFixe}
              onChange={(e) => update("nombreJours", e.target.value)}
            />
          </Champ>

          <Champ label="Date de départ" erreur={erreurs.dateDepart}>
            <input type="date" className={inputBase} value={form.dateDepart}
              onChange={(e) => update("dateDepart", e.target.value)} />
          </Champ>

          <Champ label="Date de reprise de service">
            <input type="date" className={`${inputBase} bg-gray-100`} value={form.dateRepriseService} readOnly />
          </Champ>

          {estAnnuel && (
            <Champ label="Au titre de l'année">
              <input type="number" className={inputBase} value={form.auTitreAnnee}
                onChange={(e) => update("auTitreAnnee", e.target.value)} />
            </Champ>
          )}

          {estAnnuel && (
            <Champ label="Pour en jouir à" erreur={erreurs.pourEnJouirA}>
              <input className={inputBase} value={form.pourEnJouirA}
                onChange={(e) => update("pourEnJouirA", e.target.value)} />
            </Champ>
          )}

          {estAbsence && (
            <>
              <Champ label="Motif" erreur={erreurs.motif}>
                <input className={inputBase} value={form.motif}
                  onChange={(e) => update("motif", e.target.value)} />
              </Champ>
              <Champ label="Lieu" erreur={erreurs.lieu}>
                <input className={inputBase} value={form.lieu}
                  onChange={(e) => update("lieu", e.target.value)} />
              </Champ>
            </>
          )}

          {estMaladie && (
            <Champ label="Référence certificat médical" erreur={erreurs.justificatifMedical}>
              <input className={inputBase} value={form.justificatifMedical}
                onChange={(e) => update("justificatifMedical", e.target.value)}
                placeholder="N° ou référence du certificat" />
            </Champ>
          )}

          {estMaternite && (
            <>
              <Champ label="Date d'accouchement prévue" erreur={erreurs.dateAccouchementPrevue}>
                <input type="date" className={inputBase} value={form.dateAccouchementPrevue}
                  onChange={(e) => update("dateAccouchementPrevue", e.target.value)} />
              </Champ>
              <Champ label="Référence certificat de grossesse" erreur={erreurs.certificatGrossesse}>
                <input className={inputBase} value={form.certificatGrossesse}
                  onChange={(e) => update("certificatGrossesse", e.target.value)} />
              </Champ>
            </>
          )}

          {estPaternite && (
            <Champ label="Référence acte de naissance" erreur={erreurs.acteNaissance}>
              <input className={inputBase} value={form.acteNaissance}
                onChange={(e) => update("acteNaissance", e.target.value)} />
            </Champ>
          )}

          {estHospitalisation && (
            <>
              <Champ label="Personne hospitalisée" erreur={erreurs.personneHospitalisee}>
                <input className={inputBase} value={form.personneHospitalisee}
                  onChange={(e) => update("personneHospitalisee", e.target.value)} />
              </Champ>
              <Champ label="Lien de parenté" erreur={erreurs.lienParente}>
                <select className={inputBase} value={form.lienParente}
                  onChange={(e) => update("lienParente", e.target.value)}>
                  <option value="">-- Choisir --</option>
                  <option value="Conjoint">Conjoint</option>
                  <option value="Enfant à charge">Enfant à charge</option>
                </select>
              </Champ>
              <Champ label="Référence justificatif d'hospitalisation" erreur={erreurs.certificatHospitalisation}>
                <input className={inputBase} value={form.certificatHospitalisation}
                  onChange={(e) => update("certificatHospitalisation", e.target.value)} />
              </Champ>
            </>
          )}

          {estEducation && (
            <Champ label="Domaine" erreur={erreurs.domaine}>
              <select className={inputBase} value={form.domaine}
                onChange={(e) => update("domaine", e.target.value)}>
                <option value="">-- Choisir --</option>
                {DOMAINES_EDUCATION.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </Champ>
          )}

        </div>
      </section>

      {estAnnuel && (
        <section>
          <h3 className="font-semibold text-green-900 mb-3">Reliquat de congé </h3>
          <div className="grid grid-cols-2 gap-4">
            <Champ label="Reliquat disponible avant ce congé">
              <input
                className={`${inputBase} bg-gray-100 font-semibold text-green-900`}
                value={form.ancienReliquat !== "" ? `${form.ancienReliquat} j` : "— (sélectionnez un agent)"}
                readOnly
              />
            </Champ>
            <Champ label="Nouveau reliquat après ce congé">
              <input
                className={`${inputBase} bg-gray-100 font-semibold`}
                value={form.nouveauReliquat !== "" ? `${form.nouveauReliquat} j` : "—"}
                readOnly
              />
            </Champ>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Dotation annuelle de 30 jours , accordée chaque 1er janvier au titre de l'année indiquée ci-dessus. Le reliquat non utilisé n'est pas reporté d'une année sur l'autre.
          </p>
        </section>
      )}

      {estAnnuel && (
        <section>
          <h3 className="font-semibold text-green-900 mb-3">Agent assurant l'intérim</h3>
          <div className="grid grid-cols-2 gap-4">

            <div className="col-span-2">
              <ComboboxAgent
                label="IM"
                value={form.interimIM}
                onChangeText={(val) => update("interimIM", val)}
                onSelectAgent={selectionnerInterim}
                erreur={erreurs.interimIM}
              />
            </div>

            <Champ label="Nom" erreur={erreurs.interimNom}>
              <input className={`${inputBase} bg-gray-100`} value={form.interimNom} readOnly
                placeholder="Rempli automatiquement" />
            </Champ>

            <Champ label="Prénom">
              <input className={`${inputBase} bg-gray-100`} value={form.interimPrenom} readOnly
                placeholder="Rempli automatiquement" />
            </Champ>

            <Champ label="Corps / Grade" erreur={erreurs.interimCorpsGrade}>
              <input className={`${inputBase} bg-gray-100`} value={form.interimCorpsGrade} readOnly
                placeholder="Rempli automatiquement" />
            </Champ>

            <Champ label="Fonction assurée" erreur={erreurs.interimFonction}>
              <input className={inputBase} value={form.interimFonction}
                onChange={(e) => update("interimFonction", e.target.value)} />
            </Champ>

          </div>
        </section>
      )}

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button onClick={onCancel} className="px-5 py-2 rounded border text-gray-600 hover:bg-gray-50">
          Annuler
        </button>
        <button onClick={handleSubmit} className="px-5 py-2 rounded bg-green-900 text-white hover:bg-green-800">
          Enregistrer
        </button>
      </div>

    </div>
  )
}

function ComboboxAgent({ label, value, onChangeText, onSelectAgent, erreur }) {
  const [ouvert, setOuvert] = useState(false)
  const wrapperRef = useRef(null)

  const suggestions = value.trim()
    ? AGENTS_MOCK.filter((a) =>
        a.im.toLowerCase().includes(value.toLowerCase()) ||
        a.nom.toLowerCase().includes(value.toLowerCase()) ||
        a.prenom.toLowerCase().includes(value.toLowerCase())
      )
    : AGENTS_MOCK

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOuvert(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div ref={wrapperRef} className="relative">
      <label className="block text-sm text-gray-600 mb-1">{label}</label>

      <input
        className={inputBase}
        value={value}
        placeholder="Saisir ou choisir un IM..."
        onChange={(e) => {
          onChangeText(e.target.value)
          setOuvert(true)
        }}
        onFocus={() => setOuvert(true)}
      />

      {erreur && <p className="text-red-600 text-xs mt-1">{erreur}</p>}

      {ouvert && suggestions.length > 0 && (
        <div className="absolute z-30 mt-1 w-full bg-white border border-gray-300 rounded shadow-lg max-h-56 overflow-y-auto">
          {suggestions.map((agent) => (
            <button
              key={agent.im}
              type="button"
              onClick={() => {
                onSelectAgent(agent)
                setOuvert(false)
              }}
              className="w-full text-left px-3 py-2 hover:bg-green-50 border-b last:border-b-0"
            >
              <p className="font-medium text-gray-800">{agent.im}</p>
              <p className="text-xs text-gray-500">
                {agent.nom} {agent.prenom} — {agent.grade}
              </p>
            </button>
          ))}
        </div>
      )}

      {ouvert && suggestions.length === 0 && (
        <div className="absolute z-30 mt-1 w-full bg-white border border-gray-300 rounded shadow-lg p-3 text-sm text-gray-500">
          Aucun agent trouvé pour "{value}".
        </div>
      )}
    </div>
  )
}

function Champ({ label, erreur, children }) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      {children}
      {erreur && <p className="text-red-600 text-xs mt-1">{erreur}</p>}
    </div>
  )
}