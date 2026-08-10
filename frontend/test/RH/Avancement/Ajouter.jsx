import { useState, useEffect, useRef } from "react"
import { TYPES_AVANCEMENT, AGENTS_MOCK_AVANCEMENT, CLASSES } from "./constants/avancement"
import { estEligibleAvancementClasse, classeSuperieure, prochaineEcheanceEchelon } from "./utils/avancement"

const inputBase =
  "border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"

export default function AjouterAvancement({ type, onSubmit, onCancel }) {

  const config = TYPES_AVANCEMENT[type] || {}
  const estClasse = type === "classe"

  const [form, setForm] = useState({
    im: "",
    nom: "",
    prenom: "",
    corps: "",
    grade: "",
    classeActuelle: "",
    echelonActuel: "",
    dateEchelonActuel: "",
    classeVisee: "",
    eligible: false,
    dateDemande: new Date().toISOString().split("T")[0],
    avisCAP: "",
    observation: ""
  })

  const [erreurs, setErreurs] = useState({})

  const update = (champ, valeur) => setForm((prev) => ({ ...prev, [champ]: valeur }))

  const selectionnerAgent = (agent) => {
    const classeSup = classeSuperieure(agent.classeId)
    const eligible = estEligibleAvancementClasse(agent)
    setForm((prev) => ({
      ...prev,
      im: agent.im,
      nom: agent.nom,
      prenom: agent.prenom,
      corps: agent.corps,
      grade: agent.grade,
      classeActuelle: agent.classeId,
      echelonActuel: agent.echelonActuel,
      dateEchelonActuel: agent.dateEchelonActuel,
      classeVisee: classeSup?.id || "",
      eligible
    }))
  }

  const validerFormulaire = () => {
    const err = {}
    if (!form.im.trim()) err.im = "L'IM est requis"
    if (!form.nom.trim()) err.nom = "Sélectionnez un agent via l'IM"
    if (estClasse && !form.eligible) {
      err.eligible = "Agent non éligible : condition Art. 48 non remplie (dernier échelon + 3 ans)"
    }
    setErreurs(err)
    return Object.keys(err).length === 0
  }

  const handleSubmit = () => {
    if (!validerFormulaire()) return
    onSubmit(form)
  }

  const classeActuelleLabel = CLASSES.find((c) => c.id === form.classeActuelle)?.label
  const classeViseeLabel = CLASSES.find((c) => c.id === form.classeVisee)?.label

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
        <h3 className="font-semibold text-gray-900 mb-3">Situation actuelle</h3>
        <div className="grid grid-cols-2 gap-4">

          <Champ label="Classe actuelle">
            <input className={`${inputBase} bg-gray-100`} value={classeActuelleLabel || ""} readOnly />
          </Champ>

          <Champ label="Échelon actuel">
            <input className={`${inputBase} bg-gray-100`} value={form.echelonActuel} readOnly />
          </Champ>

          <Champ label="Date de prise d'échelon">
            <input className={`${inputBase} bg-gray-100`} value={form.dateEchelonActuel} readOnly />
          </Champ>

          {!estClasse && form.dateEchelonActuel && (
            <Champ label="Prochaine échéance ">
              <input
                className={`${inputBase} bg-gray-100`}
                value={prochaineEcheanceEchelon(form.dateEchelonActuel).toLocaleDateString("fr-FR")}
                readOnly
              />
            </Champ>
          )}

        </div>
      </section>

      {estClasse && (
        <section>
          <h3 className="font-semibold text-gray-900 mb-3">Avancement de classe</h3>

          <div className={`rounded-lg border p-4 mb-4 text-sm ${
            form.eligible ? "border-gray-900 text-gray-900" : "border-gray-200 text-gray-400"
          }`}>
            {form.im
              ? form.eligible
                ? `Éligible — dernier échelon atteint depuis plus de 3 ans. Classe visée : ${classeViseeLabel || "sommet déjà atteint"}.`
                : "Non éligible : condition d'ancienneté au dernier échelon non remplie."
              : "Sélectionnez un agent pour vérifier l'éligibilité."}
          </div>
          {erreurs.eligible && <p className="text-red-600 text-xs mb-4">{erreurs.eligible}</p>}

          <div className="grid grid-cols-2 gap-4">
            <Champ label="Classe visée">
              <input className={`${inputBase} bg-gray-100`} value={classeViseeLabel || "-"} readOnly />
            </Champ>

            <Champ label="Avis de la Commission Administrative Paritaire">
              <select className={inputBase} value={form.avisCAP} onChange={(e) => update("avisCAP", e.target.value)}>
                <option value="">-- En attente --</option>
                <option value="favorable">Favorable</option>
                <option value="defavorable">Défavorable</option>
              </select>
            </Champ>
          </div>
        </section>
      )}

      <section>
        <Champ label="Date de la demande">
          <input type="date" className={inputBase} value={form.dateDemande}
            onChange={(e) => update("dateDemande", e.target.value)} />
        </Champ>
      </section>

      <section>
        <Champ label="Observation">
          <textarea
            className={inputBase}
            rows={3}
            value={form.observation}
            onChange={(e) => update("observation", e.target.value)}
          />
        </Champ>
      </section>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button onClick={onCancel} className="px-5 py-2 rounded border border-gray-300 text-gray-600 hover:bg-gray-50">
          Annuler
        </button>
        <button onClick={handleSubmit} className="px-5 py-2 rounded bg-gray-900 text-white hover:bg-gray-800">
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
    ? AGENTS_MOCK_AVANCEMENT.filter((a) =>
        a.im.toLowerCase().includes(value.toLowerCase()) ||
        a.nom.toLowerCase().includes(value.toLowerCase()) ||
        a.prenom.toLowerCase().includes(value.toLowerCase())
      )
    : AGENTS_MOCK_AVANCEMENT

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