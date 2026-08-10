import { useState } from "react"
import Liste from "./Liste"
import Ajouter from "./Ajouter"

import {
  FaUserTie,
  FaSearch,
  FaPlus,
  FaTimes,
  FaFileExcel,
  FaUpload,
  FaSyncAlt
} from "react-icons/fa"

export default function Personnel() {

  const [search, setSearch] = useState("")
  const [openModal, setOpenModal] = useState(false)

  const handleExport = () => {
    console.log("Export Excel")
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (file) {
      console.log("Import fichier :", file)
    }
  }

  const handleRefresh = () => {
    window.location.reload()
  }

  const handleCloseModal = () => {
    setOpenModal(false)
  }

  return (
    <div className="p-6">

      <div className="bg-white p-6 rounded-xl shadow">

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="bg-green-100 p-3 rounded-lg shrink-0">
              <FaUserTie className="text-green-800 text-xl" />
            </div>

            <div>

              <h1 className="text-2xl font-bold text-gray-800">
                Gestion des personnels
              </h1>

              <p className="mt-0.5 text-gray-500 text-sm">
                Suivi et gestion des dossiers du personnel.
              </p>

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
                className="border pl-9 pr-4 py-2 rounded-lg w-full sm:w-56 text-sm focus:outline-none focus:border-green-700 focus:ring-1 focus:ring-green-700"
              />

            </div>

            <div className="flex items-center gap-1 border rounded-lg p-1">

              <label
                title="Importer un fichier Excel"
                className="cursor-pointer text-gray-500 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-md transition"
              >
                <FaUpload />
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  hidden
                  onChange={handleImport}
                />
              </label>

              <button
                onClick={handleExport}
                title="Exporter en Excel"
                className="text-gray-500 hover:text-green-700 hover:bg-green-50 p-2 rounded-md transition"
              >
                <FaFileExcel />
              </button>

              <button
                onClick={handleRefresh}
                title="Actualiser"
                className="text-gray-500 hover:text-gray-800 hover:bg-gray-100 p-2 rounded-md transition"
              >
                <FaSyncAlt />
              </button>

            </div>

            <button
              onClick={() => setOpenModal(true)}
              className="bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-green-600 flex items-center gap-2 text-sm font-medium"
            >
              <FaPlus className="text-xs" />
              Nouveau
            </button>

          </div>

        </div>

      </div>

      <div className="mt-6">
        <Liste search={search} />
      </div>

      {openModal && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl max-h-[90vh] flex flex-col">

            <div className="flex items-center justify-between border-b p-5 shrink-0">

              <div>

                <h2 className="text-lg font-bold text-gray-800">
                  Ajouter un personnel
                </h2>

                <p className="text-gray-500 text-sm mt-0.5">
                  Formulaire d'enregistrement du personnel
                </p>

              </div>

              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-red-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"
              >
                <FaTimes />
              </button>

            </div>

            <div className="p-6 overflow-y-auto">

              <Ajouter onClose={handleCloseModal} />

            </div>

          </div>

        </div>

      )}

    </div>
  )
}