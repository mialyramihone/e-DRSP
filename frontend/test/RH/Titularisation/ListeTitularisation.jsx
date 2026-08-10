import {
  FaEye,
  FaEdit,
  FaTrash,
  FaUserCircle,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaHourglassHalf
} from "react-icons/fa"

import { useState } from "react"
import ProfilTitularisation from "./ProfilTitularisation"

export default function ListeTitularisation({ search }) {

  const data = [
    {
      nom: "Rakoto Jean",
      matricule: "12345",
      sexe: "M",
      corps: "Attaché d'Administration",
      cadre: "A2",
      dateDebutStage: "01/07/2025",
      dateFinStage: "30/06/2026",
      statut: "Stage en cours",
      decision: "En attente"
    },
    {
      nom: "Rabe Marie",
      matricule: "67890",
      sexe: "F",
      corps: "Infirmier",
      cadre: "C",
      dateDebutStage: "15/03/2025",
      dateFinStage: "14/03/2026",
      statut: "Stage terminé",
      decision: "Titularisé"
    },
    {
      nom: "Andrianarivo Faly",
      matricule: "11223",
      sexe: "M",
      corps: "Technicien",
      cadre: "B1",
      dateDebutStage: "10/10/2024",
      dateFinStage: "09/10/2025",
      statut: "Redoublement",
      decision: "Prolongation"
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

  const getStatutBadge = (statut, decision) => {
    if (decision === "Titularisé") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 flex items-center gap-1 w-fit">
          <FaCheckCircle className="text-xs" /> Titularisé
        </span>
      )
    }
    if (decision === "Prolongation") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 flex items-center gap-1 w-fit">
          <FaHourglassHalf className="text-xs" /> Prolongation
        </span>
      )
    }
    if (decision === "Licencié") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 flex items-center gap-1 w-fit">
          <FaTimesCircle className="text-xs" /> Licencié
        </span>
      )
    }
    if (statut === "Stage en cours") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 flex items-center gap-1 w-fit">
          <FaClock className="text-xs" /> Stage en cours
        </span>
      )
    }
    if (statut === "Redoublement") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 flex items-center gap-1 w-fit">
          <FaHourglassHalf className="text-xs" /> Redoublement
        </span>
      )
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
        {statut}
      </span>
    )
  }

  return (
    <>

      <div className="bg-white rounded-xl shadow overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-sm">

            <thead>
              <tr className="border-b bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                <th className="p-3 text-left font-medium">Agent</th>
                <th className="p-3 text-left font-medium">Matricule</th>
                <th className="p-3 text-left font-medium">Corps</th>
                <th className="p-3 text-left font-medium">Cadre</th>
                <th className="p-3 text-left font-medium">Début Stage</th>
                <th className="p-3 text-left font-medium">Fin Stage</th>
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
                    <td className="p-3 text-gray-600">{p.corps}</td>
                    <td className="p-3 text-gray-600">{p.cadre}</td>
                    <td className="p-3 text-gray-600 text-xs">{p.dateDebutStage}</td>
                    <td className="p-3 text-gray-600 text-xs">{p.dateFinStage}</td>

                    <td className="p-3">
                      {getStatutBadge(p.statut, p.decision)}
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
                          title="Modifier la décision"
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
                    Aucun agent en stage trouvé.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ===== MODAL PROFIL ===== */}
      {openProfil && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center px-6 py-4 border-b sticky top-0 bg-white">

              <h2 className="text-lg font-bold text-gray-800">
                Dossier de titularisation
              </h2>

              <button
                onClick={() => setOpenProfil(false)}
                className="text-gray-400 hover:text-red-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-xl leading-none"
              >
                ×
              </button>

            </div>

            <ProfilTitularisation personnel={selectedPersonnel} />

          </div>

        </div>
      )}

    </>
  )
}