import {
  FaEye,
  FaEdit,
  FaTrash,
  FaUserCircle,
  FaArrowUp,
  FaArrowRight,
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaTimesCircle
} from "react-icons/fa"
import { useState } from "react"
import { TYPES_AVANCEMENT, CLASSES } from "./constants/avancement"
import ProfilAvancement from "./Profil" 

export default function ListeAvancement({ search = "", demandes = [], onSelect }) {

  const filtered = demandes.filter((d) =>
    `${d.nom} ${d.prenom} ${d.im}`.toLowerCase().includes(search.toLowerCase())
  )

  const [openProfil, setOpenProfil] = useState(false)
  const [selectedDemande, setSelectedDemande] = useState(null)

  const ouvrirProfil = (demande) => {
    setSelectedDemande(demande)
    setOpenProfil(true)
  }

  const badgeStatut = (statut) => {
    const styles = {
      "Validé": "bg-emerald-100 text-emerald-700",
      "Rejeté": "bg-rose-100 text-rose-700",
      "Avis CAP favorable": "bg-blue-100 text-blue-700",
      "Avis CAP défavorable": "bg-orange-100 text-orange-700",
      "En attente": "bg-amber-100 text-amber-700",
      "En cours": "bg-indigo-100 text-indigo-700"
    }
    return styles[statut] || "bg-gray-100 text-gray-700"
  }

  const getStatutIcon = (statut) => {
    if (statut === "Validé") return <FaCheckCircle className="text-emerald-500 text-xs" />
    if (statut === "Rejeté" || statut === "Avis CAP défavorable") return <FaTimesCircle className="text-rose-500 text-xs" />
    if (statut === "En attente") return <FaClock className="text-amber-500 text-xs" />
    return <FaArrowRight className="text-gray-400 text-xs" />
  }

  const formatDate = (date) => {
    if (!date) return "-"
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })
  }

  const getGradeColor = (classeId) => {
    const colors = {
      A1: "text-purple-700 bg-purple-50",
      A2: "text-blue-700 bg-blue-50",
      B1: "text-emerald-700 bg-emerald-50",
      B2: "text-teal-700 bg-teal-50",
      C1: "text-amber-700 bg-amber-50",
      C2: "text-orange-700 bg-orange-50",
      D: "text-rose-700 bg-rose-50"
    }
    return colors[classeId] || "text-gray-700 bg-gray-50"
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        
        {/* En-tête avec compteur */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-gray-50/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <FaArrowUp className="text-emerald-600 text-sm" />
            </div>
            <h3 className="text-sm font-semibold text-gray-700">
              Demandes d'avancement
            </h3>
          </div>
          <span className="text-xs bg-gray-200 text-gray-600 px-2.5 py-1 rounded-full font-medium">
            {filtered.length}
          </span>
        </div>

        {/* Tableau */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-400 text-[11px] uppercase tracking-wider">
                <th className="p-4 text-left font-semibold">Agent</th>
                <th className="p-4 text-left font-semibold">Type</th>
                <th className="p-4 text-left font-semibold">Classe / Échelon</th>
                <th className="p-4 text-left font-semibold">Date demande</th>
                <th className="p-4 text-left font-semibold">Statut</th>
                <th className="p-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                        <FaArrowUp className="text-gray-300 text-xl" />
                      </div>
                      <p className="text-gray-400 text-sm font-medium">
                        Aucune demande d'avancement
                      </p>
                      <p className="text-gray-300 text-xs">
                        Les demandes apparaitront ici une fois créées.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((d) => (
                  <tr
                    key={d.id}
                    onClick={() => onSelect?.(d)}
                    className="border-b border-gray-50 hover:bg-gray-50/70 transition-colors cursor-pointer group"
                  >
                    {/* Agent */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-linear-to-br from-emerald-50 to-emerald-100 flex items-center justify-center shrink-0">
                          <FaUserCircle className="text-emerald-600 text-xl" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 text-sm">
                            {d.nom} {d.prenom}
                          </div>
                          <div className="text-xs text-gray-400 font-mono">
                            {d.im}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="p-4">
                      <span className="text-gray-700 text-sm">
                        {TYPES_AVANCEMENT[d.type]?.label || d.type}
                      </span>
                    </td>

                    {/* Classe / Échelon */}
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${getGradeColor(d.classeActuelle)}`}>
                          {CLASSES.find((c) => c.id === d.classeActuelle)?.label || d.classeActuelle}
                        </span>
                        <span className="text-gray-400 text-xs">·</span>
                        <span className="text-gray-500 text-xs">
                          éch. {d.echelonActuel}
                        </span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <FaCalendarAlt className="text-gray-300 text-[10px]" />
                        <span className="text-sm">{formatDate(d.dateDemande)}</span>
                      </div>
                    </td>

                    {/* Statut */}
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${badgeStatut(d.statut)}`}>
                        {getStatutIcon(d.statut)}
                        {d.statut}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            ouvrirProfil(d)
                          }}
                          title="Voir le détail"
                          className="text-gray-300 hover:text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg transition-all group-hover:opacity-100"
                        >
                          <FaEye className="text-sm" />
                        </button>
                        <button
                          onClick={(e) => e.stopPropagation()}
                          title="Modifier"
                          className="text-gray-300 hover:text-amber-600 hover:bg-amber-50 p-1.5 rounded-lg transition-all"
                        >
                          <FaEdit className="text-sm" />
                        </button>
                        <button
                          onClick={(e) => e.stopPropagation()}
                          title="Supprimer"
                          className="text-gray-300 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-all"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pied avec info */}
        {filtered.length > 0 && (
          <div className="px-5 py-2.5 border-t border-gray-100 bg-gray-50/30 flex justify-between items-center text-xs text-gray-400">
            <span>{filtered.length} demande{filtered.length > 1 ? 's' : ''} affichée{filtered.length > 1 ? 's' : ''}</span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              En attente : {filtered.filter(d => d.statut === "En attente").length}
            </span>
          </div>
        )}

      </div>

      {/* Modal Profil */}
      {openProfil && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center px-6 py-4 border-b sticky top-0 bg-white z-10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                  <FaArrowUp className="text-emerald-600 text-sm" />
                </div>
                <h2 className="text-lg font-bold text-gray-800">
                  Détail de la demande d'avancement
                </h2>
              </div>
              <button
                onClick={() => setOpenProfil(false)}
                className="text-gray-400 hover:text-rose-600 text-2xl w-8 h-8 flex items-center justify-center rounded-lg hover:bg-rose-50 transition"
              >
                ×
              </button>
            </div>
            <ProfilAvancement demande={selectedDemande} />
          </div>
        </div>
      )}
    </>
  )
}