import { useState, useEffect, useRef } from "react"
import { TYPES_PENSION, AGENTS_MOCK_PENSION } from "./constants/pension"
import {
  determinerEligibilites,
  calculerIndemniteInstallation,
  calculerSecoursDeces
} from "./utils/pension"

const inputBase =
  "border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"

export default function AjouterPension({ type, onSubmit, onCancel }) {

  const config = TYPES_PENSION[type] || {}
  const estDeces = type === "deces"
  const estDisciplinaire = type === "disciplinaire"

  const [form, setForm] = useState({
    im: "",
    nom: "",
    prenom: "",
    corps: "",
    grade: "",
    dateNaissance: "",
    dateEntreeFonction: "",
    dernierSalaire: "",
    age: "",
    anneesService: "",
    eligible: false,
    dateDemande: new Date().toISOString().split("T")[0],
    dateEffet: "",
    indemniteInstallation: "",
    secoursDeces: "",
    conjointNom: "",
    nombreEnfantsCharge: "",
    referenceConseilDiscipline: "",
    observation: ""
  })

  const [erreurs, setErreurs] = useState({})

  const update = (champ, valeur) => setForm((prev) => ({ ...prev, [champ]: valeur }))

  const selectionnerAgent = (agent) => {
    const { age, annees, eligibilites } = determinerEligibilites(agent)
    const indemnite = calculerIndemniteInstallation(annees, agent.dernierSalaire)
    const secours = calculerSecoursDeces(agent.dernierSalaire)

    setForm((prev) => ({
      ...prev,
      im: agent.im,
      nom: agent.nom,
      prenom: agent.prenom,
      corps: agent.corps,
      grade: agent.grade,
      dateNaissance: agent.dateNaissance,
      dateEntreeFonction: agent.dateEntreeFonction,
      dernierSalaire: agent.dernierSalaire,
      age,
      anneesService: annees,
      eligible: estDeces || estDisciplinaire ? true : eligibilites.includes(type),
      indemniteInstallation: indemnite.montant,
      secoursDeces: estDeces ? secours : ""
    }))
  }

  const validerFormulaire = () => {
    const err = {}
    if (!form.im.trim()) err.im = "L'IM est requis"
    if (!form.nom.trim()) err.nom = "Sélectionnez un agent via l'IM"
    if (!form.dateEffet) err.dateEffet = "La date d'effet est requise"

    if (!estDeces && !estDisciplinaire && !form.eligible) {
      err.eligible = `Agent non éligible à ce type de départ selon les conditions de l'${config.baseLegale}`
    }

    if (estDeces && !form.conjointNom.trim() && !form.nombreEnfantsCharge) {
      err.conjointNom = "Indiquer au moins un ayant droit (conjoint ou enfant à charge)"
    }

    if (estDisciplinaire && !form.referenceConseilDiscipline.trim()) {
      err.referenceConseilDiscipline = "Référence de l'avis du Conseil de Discipline requise"
    }

    setErreurs(err)
    return Object.keys(err).length === 0
  }

  const handleSubmit = () => {
    if (!validerFormulaire()) return
    onSubmit(form)
  }

  return (
    <div className="space-y-6">

      <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-xs text-gray-600">
        Référence légale : {config.baseLegale} — {config.description}
      </div>

      <section>
        <h3 className="font-semibold text-gray-900 mb-3">Identification de l'agent</h3>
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
            <input className={`${inputBase} bg-gray-100`} value={form.nom} readOnly placeholder="Rempli automatiquement" />
          </Champ>
          <Champ label="Prénom">
            <input className={`${inputBase} bg-gray-100`} value={form.prenom} readOnly placeholder="Rempli automatiquement" />
          </Champ>
          <Champ label="Corps">
            <input className={`${inputBase} bg-gray-100`} value={form.corps} readOnly placeholder="Rempli automatiquement" />
          </Champ>
          <Champ label="Grade">
            <input className={`${inputBase} bg-gray-100`} value={form.grade} readOnly placeholder="Rempli automatiquement" />
          </Champ>

        </div>
      </section>

      <section>
        <h3 className="font-semibold text-gray-900 mb-3">Situation</h3>
        <div className="grid grid-cols-2 gap-4">

          <Champ label="Âge">
            <input className={`${inputBase} bg-gray-100`} value={form.age !== "" ? `${form.age} ans` : ""} readOnly />
          </Champ>

          <Champ label="Années de service effectif">
            <input className={`${inputBase} bg-gray-100`} value={form.anneesService !== "" ? `${form.anneesService} ans` : ""} readOnly />
          </Champ>

          <Champ label="Dernier salaire mensuel (Ar)">
            <input className={`${inputBase} bg-gray-100`} value={form.dernierSalaire ? Number(form.dernierSalaire).toLocaleString("fr-FR") : ""} readOnly />
          </Champ>

          <Champ label="Date d'effet du départ" erreur={erreurs.dateEffet}>
            <input type="date" className={inputBase} value={form.dateEffet}
              onChange={(e) => update("dateEffet", e.target.value)} />
          </Champ>

        </div>
      </section>

      {!estDeces && !estDisciplinaire && (
        <section>
          <div className={`rounded-lg border p-4 text-sm ${
            form.eligible ? "border-gray-900 text-gray-900" : "border-gray-200 text-gray-400"
          }`}>
            {form.im
              ? form.eligible
                ? `Éligible à ce type de départ selon ${config.baseLegale}.`
                : `Non éligible : conditions d'âge/ancienneté de ${config.baseLegale} non remplies.`
              : "Sélectionnez un agent pour vérifier l'éligibilité."}
          </div>
          {erreurs.eligible && <p className="text-red-600 text-xs mt-2">{erreurs.eligible}</p>}
        </section>
      )}

      {estDisciplinaire && (
        <section>
          <h3 className="font-semibold text-gray-900 mb-3">Procédure disciplinaire </h3>
          <Champ label="Référence de l'avis du Conseil de Discipline" erreur={erreurs.referenceConseilDiscipline}>
            <input className={inputBase} value={form.referenceConseilDiscipline}
              onChange={(e) => update("referenceConseilDiscipline", e.target.value)} />
          </Champ>
        </section>
      )}

      {estDeces && (
        <section>
          <h3 className="font-semibold text-gray-900 mb-3">Ayants droit </h3>
          <div className="grid grid-cols-2 gap-4">
            <Champ label="Nom du conjoint" erreur={erreurs.conjointNom}>
              <input className={inputBase} value={form.conjointNom}
                onChange={(e) => update("conjointNom", e.target.value)} />
            </Champ>
            <Champ label="Nombre d'enfants à charge">
              <input type="number" min="0" className={inputBase} value={form.nombreEnfantsCharge}
                onChange={(e) => update("nombreEnfantsCharge", e.target.value)} />
            </Champ>
            <Champ label="Secours décès (12 mois de solde)">
              <input className={`${inputBase} bg-gray-100`} value={form.secoursDeces ? `${Number(form.secoursDeces).toLocaleString("fr-FR")} Ar` : ""} readOnly />
            </Champ>
          </div>
        </section>
      )}

      {!estDeces && (
        <section>
          <h3 className="font-semibold text-gray-900 mb-3">Indemnité d'installation</h3>
          <Champ label="Montant estimé, plafonné à 12 mois du dernier salaire">
            <input className={`${inputBase} bg-gray-100`} value={form.indemniteInstallation ? `${Number(form.indemniteInstallation).toLocaleString("fr-FR")} Ar` : ""} readOnly />
          </Champ>
          <p className="text-xs text-gray-400 mt-2">
            Calcul indicatif basé sur l'ancienneté ; le montant définitif est fixé par décret pris en Conseil de Gouvernement.
          </p>
        </section>
      )}

      <section>
        <Champ label="Observation">
          <textarea className={inputBase} rows={3} value={form.observation}
            onChange={(e) => update("observation", e.target.value)} />
        </Champ>
      </section>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button onClick={onCancel} className="px-5 py-2 rounded border border-gray-300 text-gray-600 hover:bg-gray-50">
          Annuler
        </button>
        <button onClick={handleSubmit} className="px-5 py-2 rounded bg-green-700 text-white hover:bg-gray-800">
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
    ? AGENTS_MOCK_PENSION.filter((a) =>
        a.im.toLowerCase().includes(value.toLowerCase()) ||
        a.nom.toLowerCase().includes(value.toLowerCase()) ||
        a.prenom.toLowerCase().includes(value.toLowerCase())
      )
    : AGENTS_MOCK_PENSION

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOuvert(false)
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
        onChange={(e) => { onChangeText(e.target.value); setOuvert(true) }}
        onFocus={() => setOuvert(true)}
      />
      {erreur && <p className="text-red-600 text-xs mt-1">{erreur}</p>}

      {ouvert && suggestions.length > 0 && (
        <div className="absolute z-30 mt-1 w-full bg-white border border-gray-300 rounded shadow-lg max-h-56 overflow-y-auto">
          {suggestions.map((agent) => (
            <button
              key={agent.im}
              type="button"
              onClick={() => { onSelectAgent(agent); setOuvert(false) }}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b last:border-b-0"
            >
              <p className="font-medium text-gray-800">{agent.im}</p>
              <p className="text-xs text-gray-500">{agent.nom} {agent.prenom} — {agent.grade}</p>
            </button>
          ))}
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