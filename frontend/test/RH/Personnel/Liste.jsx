import {
  FaEye,
  FaEdit,
  FaTrash,
  FaUserCircle
} from "react-icons/fa"

import { useState } from "react"
import Profil from "./Profil"

export default function Liste({ search }) {

  const data = [
    {
      nom: "Rakoto Jean",
      matricule: "12345",
      sexe: "M",
      fonction: "Infirmier",
      service: "Urgence",
      district: "Fianarantsoa",
      grade: "Principal",
      statut: "Actif"
    },
    {
      nom: "Rabe Marie",
      matricule: "67890",
      sexe: "F",
      fonction: "Médecin",
      service: "Maternité",
      district: "Ambalavao",
      grade: "Médecin Généraliste",
      statut: "Congé"
    }
  ]

  const [openProfil, setOpenProfil] = useState(false)
  const [selectedPersonnel, setSelectedPersonnel] = useState(null)

  const ouvrirProfil = (personnel) => {
    setSelectedPersonnel(personnel)
    setOpenProfil(true)
  }

  const filtered = data.filter(item =>
    item.nom.toLowerCase().includes(search.toLowerCase()) ||
    item.matricule.includes(search)
  )

  return (
  <>

    <div className="bg-white rounded-xl shadow overflow-hidden">

      <div className="overflow-x-auto">

        <table className="w-full text-sm">

          <thead>
            <tr className="border-b bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
              <th className="p-3 text-left font-medium">Personnel</th>
              <th className="p-3 text-left font-medium">Matricule</th>
              <th className="p-3 text-left font-medium">Fonction</th>
              <th className="p-3 text-left font-medium">Service</th>
              <th className="p-3 text-left font-medium">District</th>
              <th className="p-3 text-left font-medium">Grade</th>
              <th className="p-3 text-left font-medium">Statut</th>
              <th className="p-3 text-right font-medium">Actions</th>
            </tr>
          </thead>

          <tbody>

            {filtered.length > 0 ? (

              filtered.map((p, i) => (

                <tr
                  key={i}
                  className="border-b last:border-0 hover:bg-gray-50 transition"
                >

                  <td className="p-3">
                    <div className="flex items-center gap-3">

                      <FaUserCircle className="text-3xl text-green-700 shrink-0" />

                      <div>
                        <div className="font-semibold text-gray-800">{p.nom}</div>
                        <div className="text-xs text-gray-400">
                          {p.sexe === "M" ? "Masculin" : "Féminin"}
                        </div>
                      </div>

                    </div>
                  </td>

                  <td className="p-3 text-gray-600 font-mono text-xs">{p.matricule}</td>
                  <td className="p-3 text-gray-600">{p.fonction}</td>
                  <td className="p-3 text-gray-600">{p.service}</td>
                  <td className="p-3 text-gray-600">{p.district}</td>
                  <td className="p-3 text-gray-600">{p.grade}</td>

                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        p.statut === "Actif"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {p.statut}
                    </span>
                  </td>

                  <td className="p-3">
                    <div className="flex justify-end gap-1.5">

                      <button
                        onClick={() => ouvrirProfil(p)}
                        title="Voir le profil"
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
                  Aucun personnel trouvé.
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>

    {/* MODAL PROFIL */}
    {openProfil && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

        <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">

          <div className="flex justify-between items-center px-6 py-4 border-b sticky top-0 bg-white">

            <h2 className="text-lg font-bold text-gray-800">
              Profil du personnel
            </h2>

            <button
              onClick={() => setOpenProfil(false)}
              className="text-gray-400 hover:text-red-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-xl leading-none"
            >
              ×
            </button>

          </div>

          <Profil personnel={selectedPersonnel} />

        </div>

      </div>
    )}

  </>
)
}