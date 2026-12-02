import { useEffect, useState } from "react";
import { FaTimes, FaHistory, FaExclamationTriangle, FaCheckCircle, FaShieldAlt } from "react-icons/fa";
import api from "../../../lib/api";

export default function FichePrevision({ agentId, onClose, onRecalculer }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recalcul, setRecalcul] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/retraite/previsions/${agentId}`);
      setData(res.data);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [agentId]);

  const handleRecalculer = async () => {
    setRecalcul(true);
    try {
      await api.post(`/retraite/previsions/${agentId}/recalculer`);
      await load();
      onRecalculer?.();
    } finally { setRecalcul(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-3xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <FaShieldAlt className="w-3.5 h-3.5 text-emerald-600" /> Détail de la prévision
          </h2>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
            <FaTimes className="w-3 h-3" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {loading || !data ? (
            <p className="text-sm text-gray-400">Chargement…</p>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-3">
                <Stat label="Date prévisionnelle" value={data.prevision.date_previsionnelle?.slice(0, 10) ?? "—"} />
                <Stat label="Scénario" value={data.prevision.scenario_retenu ?? "—"} />
                <Stat label="Score fiabilité" value={`${data.prevision.score_fiabilite}%`} />
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Raisons du calcul</h3>
                <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                  {(data.prevision.raisons ?? []).map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <FaCheckCircle className="w-2.5 h-2.5 text-emerald-600 mt-1.5 shrink-0" />
                      <span>{typeof r === "string" ? r : r.message}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Anomalies détectées</h3>
                {(data.prevision.anomalies ?? []).length === 0 ? (
                  <p className="text-sm text-emerald-600">Aucune anomalie détectée.</p>
                ) : (
                  <ul className="space-y-2">
                    {data.prevision.anomalies.map((a, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300">
                        <FaExclamationTriangle className="w-3 h-3 mt-1 shrink-0" />
                        <span><span className="font-semibold">[{a.code}]</span> {a.message}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2 flex items-center gap-1.5">
                  <FaHistory className="w-3 h-3" /> Historique des recalculs
                </h3>
                <ul className="space-y-1 text-xs text-gray-500">
                  {data.historique.map((h) => (
                    <li key={h.id}>
                      {new Date(h.calculee_le).toLocaleString("fr-FR")} — cause : {h.cause}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-3 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
          <button onClick={handleRecalculer} disabled={recalcul} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50">
            {recalcul ? "Recalcul…" : "Recalculer"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-3">
      <p className="text-[10px] uppercase text-gray-500">{label}</p>
      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{value}</p>
    </div>
  );
}