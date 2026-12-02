import { useState, useEffect, useMemo } from "react";
import { FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import api from "../../../lib/api";
import DocumentsChecklist from "../../../components/DocumentsChecklist";
import { DOCUMENTS_REQUIS } from "../../../components/avancementNotifications";

const DUREE_ANCIENNETE_ANS = 3; 
const SEUIL_ALERTE_JOURS = 180;

function dateEligibilite(dateAnciennete) {
  if (!dateAnciennete) return null;
  const d = new Date(dateAnciennete);
  d.setFullYear(d.getFullYear() + DUREE_ANCIENNETE_ANS);
  return d;
}

function joursRestants(date) {
  if (!date) return null;
  return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function PrevisionsClasse() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/avancement/eligibilite-classe");
        setAgents(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Erreur de chargement des prévisions", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const previsions = useMemo(() => {
    return agents
      .map((a) => {
        const date = dateEligibilite(a.dateAncienneteEchelon);
        return { ...a, dateEligible: date, jours: joursRestants(date) };
      })
      .filter((a) => a.jours !== null && a.jours <= SEUIL_ALERTE_JOURS)
      .sort((a, b) => a.jours - b.jours);
  }, [agents]);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
      <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
        <span className="font-semibold text-gray-700 dark:text-gray-300">
          Prévisions d'avancement de classe (≤ {SEUIL_ALERTE_JOURS} jours)
        </span>
        {!loading && (
          <span className="text-gray-500 dark:text-gray-400">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{previsions.length}</span> agent(s)
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
            <tr>
              {["Agent", "Classe actuelle", "Éligible le", "Délai", "Dossier à préparer"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-400">Chargement…</td></tr>
            ) : previsions.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">Aucun avancement de classe à prévoir</td></tr>
            ) : (
              previsions.map((a) => {
                const eligible = a.jours <= 0;
                return (
                  <tr key={a.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{a.nom} {a.prenom}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.classeActuelle}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.dateEligible?.toLocaleDateString("fr-FR")}</td>
                    <td className="px-4 py-3">
                      {eligible ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                          <FaCheckCircle className="w-2.5 h-2.5" /> Éligible
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400">
                          <FaExclamationTriangle className="w-2.5 h-2.5" /> {a.jours} j
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <DocumentsChecklist
                        type="classe"
                        agentId={a.id}
                        nom={`${a.nom} ${a.prenom}`}
                        documents={DOCUMENTS_REQUIS.classe}
                        statut={eligible ? "eligible" : "a_venir"}
                        jours={a.jours}
                        echeance={a.dateEligible}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}