import { useState } from "react"
import Liste from "./Liste"
import Ajouter from "./Ajouter"
import { TYPES_CONGE } from "./constants/typesConge"

import {
  FaCalendarAlt,
  FaSearch,
  FaPlus,
  FaTimes
} from "react-icons/fa"

export default function Conge() {

  const [search, setSearch] = useState("")
  const [openModal, setOpenModal] = useState(false)
  const [openTypeMenu, setOpenTypeMenu] = useState(false)
  const [typeConge, setTypeConge] = useState(null)
  const [conges, setConges] = useState([])

  const choisirType = (type) => {
    setTypeConge(type)
    setOpenTypeMenu(false)
    setOpenModal(true)
  }

  const fermerModal = () => {
    setOpenModal(false)
    setTypeConge(null)
  }

  const handleAddConge = (nouvelleDemande) => {
    const conge = {
      id: Date.now(),
      type: typeConge,
      dateCreation: new Date().toISOString(),
      statut: nouvelleDemande.avisDirecteur || "En attente",
      ...nouvelleDemande
    }
    setConges((prev) => [conge, ...prev])
    fermerModal()
  }

  return (
    <div className="p-6">

      <div className="bg-white p-6 rounded-xl shadow">

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-3 rounded-lg shrink-0">
              <FaCalendarAlt className="text-green-800 text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Gestion des congés
              </h1>
              <p className="mt-0.5 text-gray-500 text-sm">
                Suivi et gestion des demandes de congé du personnel.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap lg:justify-end">

            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Rechercher un congé..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border pl-9 pr-4 py-2 rounded-lg w-full sm:w-56 text-sm focus:outline-none focus:border-green-700 focus:ring-1 focus:ring-green-700"
              />
            </div>

            <div className="relative">
              <button
                onClick={() => setOpenTypeMenu((v) => !v)}
                className="bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-green-600 flex items-center gap-2 text-sm font-medium"
              >
                <FaPlus className="text-xs" />
                Nouvelle demande
              </button>

              {openTypeMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white border rounded-lg shadow-lg z-40 overflow-hidden max-h-96 overflow-y-auto">
                  {Object.entries(TYPES_CONGE).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => choisirType(key)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-green-50 text-left border-t first:border-t-0"
                    >
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{val.label}</p>
                        <p className="text-xs text-gray-500">{val.baseLegale}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

      <div className="mt-6">
        <Liste search={search} conges={conges} />
      </div>

      {openModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl max-h-[90vh] flex flex-col">

            <div className="flex items-center justify-between border-b p-5 shrink-0">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  {TYPES_CONGE[typeConge]?.label}
                </h2>
                <p className="text-gray-500 text-sm mt-0.5">
                  {TYPES_CONGE[typeConge]?.baseLegale} — Statut Général des Fonctionnaires
                </p>
              </div>
              <button
                onClick={fermerModal}
                className="text-gray-400 hover:text-red-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <Ajouter
                type={typeConge}
                onSubmit={handleAddConge}
                onCancel={fermerModal}
              />
            </div>

          </div>
        </div>
      )}

    </div>
  )
}