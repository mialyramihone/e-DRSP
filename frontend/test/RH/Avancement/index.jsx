import { useState } from "react"
import { FaLayerGroup, FaSearch, FaPlus, FaTimes } from "react-icons/fa"
import ListeAvancement from "./Liste"
import AjouterAvancement from "./Ajouter"
import { TYPES_AVANCEMENT } from "./constants/avancement"

export default function Avancement() {

  const [search, setSearch] = useState("")
  const [openModal, setOpenModal] = useState(false)
  const [openTypeMenu, setOpenTypeMenu] = useState(false)
  const [type, setType] = useState(null)
  const [demandes, setDemandes] = useState([])
  const [selection, setSelection] = useState(null)

  const choisirType = (t) => {
    setType(t)
    setOpenTypeMenu(false)
    setOpenModal(true)
  }

  const fermerModal = () => {
    setOpenModal(false)
    setType(null)
  }

  const handleAjouter = (nouvelleDemande) => {
    const demande = {
      id: Date.now(),
      type,
      statut: nouvelleDemande.avisCAP === "favorable" ? "Avis CAP favorable"
            : nouvelleDemande.avisCAP === "defavorable" ? "Avis CAP défavorable"
            : "En attente",
      ...nouvelleDemande
    }
    setDemandes((prev) => [demande, ...prev])
    fermerModal()
  }

  const supprimer = (id) => {
    setDemandes((prev) => prev.filter((d) => d.id !== id))
    setSelection(null)
  }

  return (
    <div className="p-6">

      <div className="bg-white p-6 rounded-xl border border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-3 rounded-lg shrink-0">
              <FaLayerGroup className="text-green-700 text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Avancement des fonctionnaires</h1>
              <p className="mt-0.5 text-gray-400 text-sm">Échelons et classes </p>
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
                Nouvelle demande
              </button>

              {openTypeMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-40 overflow-hidden">
                  {Object.entries(TYPES_AVANCEMENT).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => choisirType(key)}
                      className="w-full flex flex-col items-start px-4 py-3 hover:bg-gray-50 text-left border-t first:border-t-0"
                    >
                      <p className="font-semibold text-gray-900 text-sm">{val.label}</p>
                      <p className="text-xs text-gray-400">{val.baseLegale} — {val.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      </div>

      <div className="mt-6">
        <ListeAvancement search={search} demandes={demandes} onSelect={setSelection} />
      </div>

      {/* MODAL AJOUT */}
      {openModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b p-5 shrink-0">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{TYPES_AVANCEMENT[type]?.label}</h2>
                <p className="text-gray-400 text-sm mt-0.5">Statut Général des Fonctionnaires</p>
              </div>
              <button onClick={fermerModal} className="text-gray-400 hover:text-gray-900 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">
                <FaTimes />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <AjouterAvancement type={type} onSubmit={handleAjouter} onCancel={fermerModal} />
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAIL / SUPPRESSION */}
      {selection && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="font-bold text-gray-900">{selection.nom} {selection.prenom}</h2>
                <p className="text-sm text-gray-400">{TYPES_AVANCEMENT[selection.type]?.label} · {selection.statut}</p>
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