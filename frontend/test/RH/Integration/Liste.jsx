import React, { useMemo, useState } from "react";
import { FaChevronRight } from "react-icons/fa";
import { Badge, formatDate, STATUTS_DOSSIER } from "./components/Shared";

export default function IntegrationListe({ records, search, onView }) {
  const [filtreStatut, setFiltreStatut] = useState("");

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const matchQuery =
        !search ||
        `${r.nom} ${r.prenom} ${r.corpsVise} ${r.serviceAffectation}`
          .toLowerCase()
          .includes(search.toLowerCase());
      const matchStatut = !filtreStatut || r.statutDossier === filtreStatut;
      return matchQuery && matchStatut;
    });
  }, [records, search, filtreStatut]);

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <p className="text-sm text-gray-500">
          {filtered.length} dossier{filtered.length > 1 ? "s" : ""}
        </p>
        <select
          value={filtreStatut}
          onChange={(e) => setFiltreStatut(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-green-700 focus:ring-1 focus:ring-green-700"
        >
          <option value="">Tous les statuts</option>
          {Object.entries(STATUTS_DOSSIER).map(([key, v]) => (
            <option key={key} value={key}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-14 text-gray-400 text-sm">
          Aucun dossier ne correspond à votre recherche.
        </div>
      ) : (
        <div className="overflow-x-auto -mx-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="px-2 py-3 font-medium">Agent</th>
                <th className="px-2 py-3 font-medium">Corps visé</th>
                <th className="px-2 py-3 font-medium">Cadre / Échelle</th>
                <th className="px-2 py-3 font-medium">Service d'affectation</th>
                <th className="px-2 py-3 font-medium">Déposé le</th>
                <th className="px-2 py-3 font-medium">Statut</th>
                <th className="px-2 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => onView(r.id)}
                  className="border-b border-gray-50 last:border-0 hover:bg-green-50/40 cursor-pointer transition"
                >
                  <td className="px-2 py-3">
                    <div className="font-medium text-gray-800">
                      {r.nom} {r.prenom}
                    </div>
                    <div className="text-xs text-gray-400">{r.cin}</div>
                  </td>
                  <td className="px-2 py-3 text-gray-600">{r.corpsVise || "—"}</td>
                  <td className="px-2 py-3 text-gray-600">
                    Cadre {r.cadre} / Éch. {r.echelle}
                  </td>
                  <td className="px-2 py-3 text-gray-600">
                    {r.serviceAffectation || "—"}
                  </td>
                  <td className="px-2 py-3 text-gray-500">
                    {formatDate(r.dateCreation)}
                  </td>
                  <td className="px-2 py-3">
                    <Badge statutDossier={r.statutDossier} />
                  </td>
                  <td className="px-2 py-3 text-right">
                    <FaChevronRight size={12} className="text-gray-300" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}