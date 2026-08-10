import { TYPES_PENSION } from "./constants/pension"

export default function ListePension({ search = "", dossiers = [], onSelect }) {

  const filtered = dossiers.filter((d) =>
    `${d.nom} ${d.prenom} ${d.im}`.toLowerCase().includes(search.toLowerCase())
  )

  const badgeStyle = (statut) => {
    if (statut === "Validé") return "border-gray-900 text-gray-900"
    if (statut === "Rejeté") return "border-red-300 text-red-600"
    return "border-gray-200 text-gray-500"
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-gray-200">
          <tr className="text-left text-gray-400 text-xs uppercase tracking-wide">
            <th className="p-4">Agent</th>
            <th className="p-4">Type de départ</th>
            <th className="p-4">Âge / Ancienneté</th>
            <th className="p-4">Date d'effet</th>
            <th className="p-4">Statut</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 && (
            <tr><td colSpan="5" className="p-6 text-center text-gray-400">Aucun dossier de pension enregistré.</td></tr>
          )}
          {filtered.map((d) => (
            <tr key={d.id} onClick={() => onSelect?.(d)} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer">
              <td className="p-4">
                <p className="font-medium text-gray-900">{d.nom} {d.prenom}</p>
                <p className="text-xs text-gray-400">{d.im}</p>
              </td>
              <td className="p-4 text-gray-700">{TYPES_PENSION[d.type]?.label}</td>
              <td className="p-4 text-gray-700">{d.age} ans · {d.anneesService} ans de service</td>
              <td className="p-4 text-gray-700">
                {d.dateEffet ? new Date(d.dateEffet).toLocaleDateString("fr-FR") : "-"}
              </td>
              <td className="p-4">
                <span className={`text-xs border rounded-full px-2 py-1 ${badgeStyle(d.statut)}`}>{d.statut}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}