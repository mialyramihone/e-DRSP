import React, { useState, useEffect } from "react";
import { FaCalendarCheck, FaExclamationTriangle, FaArrowRight } from "react-icons/fa";

const DUREE_STAGE_MOIS = 12;
const SEUIL_ALERTE_JOURS = 30; 

function dateFinStage(dateDebut, nbRedoublements) {
  if (!dateDebut) return null;
  const d = new Date(dateDebut);
  d.setMonth(d.getMonth() + DUREE_STAGE_MOIS * (1 + nbRedoublements));
  return d;
}

function joursRestants(date) {
  if (!date) return null;
  return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function Echeances() {
  const [stagiaires, setStagiaires] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStagiaires();
  }, []);

  async function fetchStagiaires() {
    setLoading(true);
    try {
      const res = await fetch("/api/titularisation/stagiaires?statut=en_stage");
      setStagiaires(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const echeances = stagiaires
    .map((s) => {
      const fin = dateFinStage(s.dateDebutStage, s.nombreRedoublements);
      return { ...s, dateFin: fin, joursRestants: joursRestants(fin) };
    })
    .filter((s) => s.joursRestants !== null)
    .sort((a, b) => a.joursRestants - b.joursRestants);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaCalendarCheck className="text-green-700" />
          Échéances de stage
        </h1>
        <p className="text-sm text-gray-500">
          Loi n°2003-011, art. 22 — décisions à prendre après avis de la CAP
        </p>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Fin de stage prévue</th>
              <th className="text-left px-4 py-3">Délai restant</th>
              <th className="text-left px-4 py-3">Redoublements</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Chargement...
                </td>
              </tr>
            )}
            {!loading && echeances.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Aucune échéance de stage à venir
                </td>
              </tr>
            )}
            {echeances.map((s) => {
              const urgent = s.joursRestants <= SEUIL_ALERTE_JOURS;
              const depasse = s.joursRestants < 0;
              return (
                <tr key={s.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    {s.agent?.nom} {s.agent?.prenom}
                  </td>
                  <td className="px-4 py-3">
                    {s.dateFin?.toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3">
                    {depasse ? (
                      <span className="flex items-center gap-1 text-red-600">
                        <FaExclamationTriangle /> Échéance dépassée de{" "}
                        {Math.abs(s.joursRestants)} j
                      </span>
                    ) : urgent ? (
                      <span className="flex items-center gap-1 text-amber-700">
                        <FaExclamationTriangle /> {s.joursRestants} j
                      </span>
                    ) : (
                      `${s.joursRestants} j`
                    )}
                  </td>
                  <td className="px-4 py-3">{s.nombreRedoublements}</td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href="/rh/titularisation/decisions"
                      className="flex items-center gap-1 text-green-700 hover:text-green-900 text-xs justify-end"
                    >
                      Traiter <FaArrowRight />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}