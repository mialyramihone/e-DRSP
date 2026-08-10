import {
  FaEye,
  FaEdit,
  FaTrash,
  FaUserCircle,
} from "react-icons/fa"

import { useState } from "react"
import { TYPES_CONGE } from "./constants/typesConge"
import Profil from "./Profil"

export default function Liste({ search = "", conges = [] }) {

  const filtered = conges.filter((c) =>
    `${c.nom} ${c.prenom} ${c.im}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const [openProfil, setOpenProfil] = useState(false)
  const [selectedConge, setSelectedConge] = useState(null)

  const ouvrirProfil = (conge) => {
    setSelectedConge(conge)
    setOpenProfil(true)
  }

  const badgeStatut = (statut) => {
    const styles = {
      "Validé": "bg-green-100 text-green-700",
      "Rejeté": "bg-red-100 text-red-700",
      "En attente": "bg-yellow-100 text-yellow-700",
      "Avis favorable direction": "bg-blue-100 text-blue-700",
      "Avis défavorable direction": "bg-orange-100 text-orange-700",
    }
    return styles[statut] || "bg-gray-100 text-gray-700"
  }

  const formatDate = (date) => {
    if (!date) return "-"
    return new Date(date).toLocaleDateString("fr-FR")
  }

  return (

    <>
    
    <div className="bg-white rounded-xl shadow overflow-hidden">

      <div className="overflow-x-auto">

        <table className="w-full text-sm">

          <thead>

            <tr className="border-b bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">

              <th className="p-3 text-left font-medium">
                Personnel
              </th>

              <th className="p-3 text-left font-medium">
                IM
              </th>

              <th className="p-3 text-left font-medium">
                Type de congé
              </th>

              <th className="p-3 text-left font-medium">
                Jours
              </th>

              <th className="p-3 text-left font-medium">
                Départ
              </th>

              <th className="p-3 text-left font-medium">
                Reprise
              </th>

              <th className="p-3 text-left font-medium">
                Statut
              </th>

              <th className="p-3 text-right font-medium">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {filtered.length > 0 ? (

              filtered.map((c) => (

                <tr
                  key={c.id}
                  className="border-b last:border-0 hover:bg-gray-50 transition"
                >

                  <td className="p-3">

                    <div className="flex items-center gap-3">

                      <FaUserCircle className="text-3xl text-green-700 shrink-0" />

                      <div>

                        <div className="font-semibold text-gray-800">
                          {c.nom} {c.prenom}
                        </div>

                        <div className="text-xs text-gray-400">
                          Demande de congé
                        </div>

                      </div>

                    </div>

                  </td>

                  <td className="p-3 text-gray-600 font-mono text-xs">
                    {c.im}
                  </td>

                  <td className="p-3 text-gray-600">
                    {TYPES_CONGE[c.type]?.label || c.type}
                  </td>

                  <td className="p-3 font-medium text-gray-700">
                    {c.nombreJours}
                  </td>

                  <td className="p-3 text-gray-600">
                    {formatDate(c.dateDepart)}
                  </td>

                  <td className="p-3 text-gray-600">
                    {formatDate(c.dateRepriseService)}
                  </td>

                  <td className="p-3">

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${badgeStatut(
                        c.statut
                      )}`}
                    >
                      {c.statut}
                    </span>

                  </td>

                  <td className="p-3">

                    <div className="flex justify-end gap-1.5">

                      <button
                        onClick={() => ouvrirProfil(c)}
                        title="Voir"
                        className="text-gray-400 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition"
                      >
                        <FaEye />
                      </button>

                      <button
                        title="Modifier"
                        className="text-gray-400 hover:text-orange-600 hover:bg-orange-50 p-2 rounded-lg transition"
                      >
                        <FaEdit />
                      </button>

                      <button
                        title="Supprimer"
                        className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition"
                      >
                        <FaTrash />
                      </button>

                    </div>

                  </td>

                </tr>

              ))

            ) : (

              <tr>

                <td
                  colSpan="8"
                  className="text-center py-12 text-gray-400 text-sm"
                >
                  Aucune demande de congé enregistrée.
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>

    {openProfil && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

        <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">

          <div className="flex justify-between items-center px-6 py-4 border-b sticky top-0 bg-white">

            <h2 className="text-lg font-bold text-gray-800">
              Détail de la demande de congé
            </h2>

            <button
              onClick={() => setOpenProfil(false)}
              className="text-gray-400 hover:text-red-600 text-2xl w-8 h-8 flex items-center justify-center"
            >
              ×
            </button>

          </div>

          <Profil conge={selectedConge} />

        </div>

      </div>
    )}

  </>
)
}