import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell, FaExclamationTriangle, FaPlay } from "react-icons/fa";
import api from "../lib/api";
import {
  predireRetraite,
  agentIdsAvecDossier,
  unwrap,
  formatDate,
  delaiLisible,
  RAPPEL_JOURS,
} from "../lib/retraitePrediction";

export default function RetraiteRappels({ retraitePath = "/retraite" }) {
  const navigate = useNavigate();
  const [rappels, setRappels] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const [prev, dos] = await Promise.all([
          api.get("/pension/previsions"),
          api.get("/retraite/dossiers").catch(() => ({ data: [] })),
        ]);
        const avecDossier = agentIdsAvecDossier(unwrap(dos));
        const liste = unwrap(prev)
          .map((agent) => ({ agent, ...predireRetraite(agent) }))
          .filter((p) => p.phase !== "a_venir" && !avecDossier.has(p.agent.id))
          .sort((a, b) => a.jours - b.jours);
        if (actif) setRappels(liste);
      } catch (e) {
        console.error("Erreur de chargement des rappels retraite", e);
      }
    })();
    return () => {
      actif = false;
    };
  }, []);

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function demarrer(p) {
    setOpen(false);
    navigate(`${retraitePath}?section=dossiers`, {
      state: { demarrer: { agent: p.agent, typeDossier: "limite_age" } },
    });
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        title="Rappels retraite"
      >
        <FaBell className="w-3.5 h-3.5" />
        {rappels.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-red-600 text-white text-[10px] font-semibold flex items-center justify-center">
            {rappels.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-96 max-w-[90vw] z-50 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-lg overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 text-xs font-medium text-gray-500 dark:text-gray-400">
            Départs à la retraite à moins de {RAPPEL_JOURS} jours
          </div>
          <div className="max-h-96 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
            {rappels.length === 0 ? (
              <p className="p-6 text-sm text-center text-gray-400 dark:text-gray-500">Aucun rappel en cours</p>
            ) : (
              rappels.map((p) => (
                <div key={p.agent.id} className="px-4 py-3 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {p.agent.nom} {p.agent.prenom}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Limite d'âge : {formatDate(p.dateLimite)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap ${
                        p.phase === "atteinte"
                          ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"
                          : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      <FaExclamationTriangle className="w-2.5 h-2.5" />
                      {p.phase === "atteinte" ? "Atteinte" : delaiLisible(p.jours)}
                    </span>
                  </div>
                  <button
                    onClick={() => demarrer(p)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    <FaPlay className="w-2.5 h-2.5" /> Démarrer la procédure
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}