import { useState } from "react"
import { FaUserClock, FaSearch, FaPlus, FaTimes, FaCalculator } from "react-icons/fa"
import ListePension from "./Liste"
import AjouterPension from "./Ajouter"
import { TYPES_PENSION } from "./constants/pension"
import { determinerEligibilites, calculerIndemniteInstallation } from "./utils/pension"

export default function Pension() {

  const [search, setSearch] = useState("")
  const [openModal, setOpenModal] = useState(false)
  const [openTypeMenu, setOpenTypeMenu] = useState(false)
  const [type, setType] = useState(null)
  const [dossiers, setDossiers] = useState([])
  const [selection, setSelection] = useState(null)

  const [simAge, setSimAge] = useState("")
  const [simAnnees, setSimAnnees] = useState("")
  const [simSalaire, setSimSalaire] = useState("")
  const [resultat, setResultat] = useState(null)

  const choisirType = (t) => { setType(t); setOpenTypeMenu(false); setOpenModal(true) }
  const fermerModal = () => { setOpenModal(false); setType(null) }

  const handleAjouter = (dossier) => {
    setDossiers((prev) => [{ id: Date.now(), type, statut: "En instruction", ...dossier }, ...prev])
    fermerModal()
  }

  const supprimer = (id) => {
    setDossiers((prev) => prev.filter((d) => d.id !== id))
    setSelection(null)
  }

  const simuler = () => {
    const age = parseInt(simAge, 10)
    const annees = parseFloat(simAnnees)
    const salaire = parseFloat(simSalaire)
    if (isNaN(age) || isNaN(annees) || isNaN(salaire)) return

    const eligibilites = []
    if (annees >= 25) eligibilites.push("anciennete")
    if (annees >= 15) eligibilites.push("proportionnelle")
    if (age >= 45 && age <= 55 && annees < 15) eligibilites.push("compensatoire")
    if (age >= 60) eligibilites.push("office_limite_age")

    const indemnite = calculerIndemniteInstallation(annees, salaire)

    setResultat({ eligibilites, indemnite })
  }

  return (
    <div className="p-6 space-y-6">

      <div className="bg-white p-6 rounded-xl border border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-3 rounded-lg shrink-0">
              <FaUserClock className="text-green-700 text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-green-900">Pension du personnel</h1>
              <p className="mt-0.5 text-gray-400 text-sm">Cessation définitive de fonctions </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap lg:justify-end">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-gray-300 pl-9 pr-4 py-2 rounded-lg w-full sm:w-56 text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
              />
            </div>

            <div className="relative">
              <button
                onClick={() => setOpenTypeMenu((v) => !v)}
                className="bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-gray-800 flex items-center gap-2 text-sm font-medium"
              >
                <FaPlus className="text-xs" />
                Nouveau dossier
              </button>

              {openTypeMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-40 overflow-hidden max-h-96 overflow-y-auto">
                  {Object.entries(TYPES_PENSION).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => choisirType(key)}
                      className="w-full flex flex-col items-start px-4 py-3 hover:bg-gray-50 text-left border-t first:border-t-0"
                    >
                      <p className="font-semibold text-gray-900 text-sm">{val.label}</p>
                      <p className="text-xs text-gray-400">{val.baseLegale}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <FaCalculator className="text-gray-700" />
          <h2 className="font-semibold text-gray-900">Simulateur de droits à la retraite</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Champ label="Âge actuel">
            <input type="number" className="border border-gray-300 rounded px-3 py-2 w-full" value={simAge} onChange={(e) => setSimAge(e.target.value)} />
          </Champ>
          <Champ label="Années de service">
            <input type="number" className="border border-gray-300 rounded px-3 py-2 w-full" value={simAnnees} onChange={(e) => setSimAnnees(e.target.value)} />
          </Champ>
          <Champ label="Dernier salaire (Ar)">
            <input type="number" className="border border-gray-300 rounded px-3 py-2 w-full" value={simSalaire} onChange={(e) => setSimSalaire(e.target.value)} />
          </Champ>
          <div className="flex items-end">
            <button onClick={simuler} className="w-full bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-gray-800">
              Simuler
            </button>
          </div>
        </div>

        {resultat && (
          <div className="mt-5 border-t border-gray-100 pt-4 text-sm space-y-2">
            <p className="font-medium text-gray-900">Résultat :</p>
            {resultat.eligibilites.length === 0 ? (
              <p className="text-gray-400">Aucune condition de départ n'est remplie pour l'instant.</p>
            ) : (
              <ul className="list-disc list-inside text-gray-700 space-y-1">
                {resultat.eligibilites.map((e) => (
                  <li key={e}>{TYPES_PENSION[e].label} ({TYPES_PENSION[e].baseLegale})</li>
                ))}
              </ul>
            )}
            <p className="text-gray-700">
              Indemnité d'installation estimée : <strong>{resultat.indemnite.montant.toLocaleString("fr-FR")} Ar</strong> ({resultat.indemnite.moisDus} mois de salaire, plafond 12 mois)
            </p>
          </div>
        )}
      </div>

      <ListePension search={search} dossiers={dossiers} onSelect={setSelection} />

      {openModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b p-5 shrink-0">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{TYPES_PENSION[type]?.label}</h2>
                <p className="text-gray-400 text-sm mt-0.5">Statut Général des Fonctionnaires</p>
              </div>
              <button onClick={fermerModal} className="text-red-400 hover:text-red-700 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">
                <FaTimes />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <AjouterPension type={type} onSubmit={handleAjouter} onCancel={fermerModal} />
            </div>
          </div>
        </div>
      )}

      {selection && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="font-bold text-gray-900">{selection.nom} {selection.prenom}</h2>
                <p className="text-sm text-gray-400">{TYPES_PENSION[selection.type]?.label} · {selection.statut}</p>
              </div>
              <button onClick={() => setSelection(null)} className="text-gray-400 hover:text-gray-900">
                <FaTimes />
              </button>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button onClick={() => setSelection(null)} className="px-4 py-2 rounded border border-gray-300 text-sm text-gray-600 hover:bg-gray-50">
                Fermer
              </button>
              <button onClick={() => supprimer(selection.id)} className="px-4 py-2 rounded bg-red-600 text-white text-sm hover:bg-red-700">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

function Champ({ label, children }) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      {children}
    </div>
  )
}