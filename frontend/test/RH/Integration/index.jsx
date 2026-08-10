import { useState } from "react"
import IntegrationListe from "./Liste"
import IntegrationAjout from "./Ajouter"
import IntegrationDetail from "./components/Detail"
import { initialRecords, nextId } from "./components/Shared"

import {
  FaUserPlus,
  FaSearch,
  FaPlus,
  FaTimes
} from "react-icons/fa"

export default function Integration() {

  const [search, setSearch] = useState("")
  const [records, setRecords] = useState(initialRecords)
  const [view, setView] = useState("liste") 
  const [selectedId, setSelectedId] = useState(null)
  const [openModal, setOpenModal] = useState(false)
  const [formMode, setFormMode] = useState("create")

  const selectedRecord = records.find((r) => r.id === selectedId) || null

  const ouvrirAjout = () => {
    setFormMode("create")
    setSelectedId(null)
    setOpenModal(true)
  }

  const ouvrirEdition = (id) => {
    if (id) setSelectedId(id)
    setFormMode("edit")
    setOpenModal(true)
  }

  const fermerModal = () => {
    setOpenModal(false)
  }

  const handleView = (id) => {
    setSelectedId(id)
    setView("detail")
  }

  const handleBack = () => {
    setView("liste")
    setSelectedId(null)
  }

  const handleSubmit = (data) => {
    if (formMode === "edit" && data.id) {
      setRecords((prev) => prev.map((r) => (r.id === data.id ? { ...r, ...data } : r)))
      setSelectedId(data.id)
      setView("detail")
    } else {
      const id = nextId(records)
      const newRecord = { ...data, id, statutDossier: data.statutDossier || "en_attente" }
      setRecords((prev) => [newRecord, ...prev])
      setSelectedId(id)
      setView("detail")
    }
    fermerModal()
  }

  const handleChangeStatut = (id, statutDossier) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, statutDossier } : r))
    )
  }

  return (
    <div className="p-6">

      <div className="bg-white p-6 rounded-xl shadow">

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-3 rounded-lg shrink-0">
              <FaUserPlus className="text-green-800 text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Intégration du personnel
              </h1>
              <p className="mt-0.5 text-gray-500 text-sm">
                Demandes d'intégration des agents non encadrés — Loi n°2003-011.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap lg:justify-end">

            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Rechercher un agent, un corps..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border pl-9 pr-4 py-2 rounded-lg w-full sm:w-56 text-sm focus:outline-none focus:border-green-700 focus:ring-1 focus:ring-green-700"
              />
            </div>

            <button
              onClick={ouvrirAjout}
              className="bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-green-600 flex items-center gap-2 text-sm font-medium"
            >
              <FaPlus className="text-xs" />
              Nouvelle intégration
            </button>

          </div>

        </div>

      </div>

      <div className="mt-6">
        {view === "detail" && selectedRecord ? (
          <IntegrationDetail
            record={selectedRecord}
            onBack={handleBack}
            onEdit={() => ouvrirEdition(selectedRecord.id)}
            onChangeStatut={handleChangeStatut}
          />
        ) : (
          <IntegrationListe
            search={search}
            records={records}
            onView={handleView}
          />
        )}
      </div>

      {openModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl max-h-[90vh] flex flex-col">

            <div className="flex items-center justify-between border-b p-5 shrink-0">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  {formMode === "edit" ? "Modifier le dossier d'intégration" : "Nouvelle demande d'intégration"}
                </h2>
                
              </div>
              <button
                onClick={fermerModal}
                className="text-gray-400 hover:text-red-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <IntegrationAjout
                mode={formMode}
                initialData={formMode === "edit" ? selectedRecord : undefined}
                onSubmit={handleSubmit}
                onCancel={fermerModal}
              />
            </div>

          </div>
        </div>
      )}

    </div>
  )
}