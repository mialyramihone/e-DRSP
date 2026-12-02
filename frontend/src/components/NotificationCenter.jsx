import React, { useState, useEffect, useMemo } from "react";
import {
  FaBell,
  FaTimes,
  FaExclamationTriangle,
  FaLayerGroup,
  FaListOl,
  FaDoorOpen,
} from "react-icons/fa";
import {
  getNotificationsEchelon,
  getNotificationsClasse,
  getNotificationsRetraite,
  LABELS_TYPE,
} from "./avancementNotifications";
import DocumentsChecklist from "./DocumentsChecklist";

const ICONES_TYPE = {
  echelon: FaLayerGroup,
  classe: FaListOl,
  retraite: FaDoorOpen,
};

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null); // notification cliquée -> ouvre la checklist
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ echelons: [], classes: [], retraites: [] });

  useEffect(() => {
    fetchTout();
    // Un rafraîchissement toutes les 12h suffit pour ce type d'alerte.
    const interval = setInterval(fetchTout, 1000 * 60 * 60 * 12);
    return () => clearInterval(interval);
  }, []);

  async function fetchTout() {
    setLoading(true);
    try {
      const [echRes, prevRes] = await Promise.all([
        fetch("/api/avancement/echelons"),
        fetch("/api/pension/previsions"),
      ]);
      const echelons = await echRes.json();
      const previsions = await prevRes.json();

     
      let classesSource = [];
      try {
        const clsRes = await fetch("/api/avancement/eligibilite-classe");
        if (clsRes.ok) classesSource = await clsRes.json();
      } catch {
        
      }

      setData({ echelons, classes: classesSource, retraites: previsions });
    } catch (e) {
      console.error("Erreur de chargement des notifications", e);
    } finally {
      setLoading(false);
    }
  }

  const notifications = useMemo(() => {
    return [
      ...getNotificationsEchelon(data.echelons),
      ...getNotificationsClasse(data.classes),
      ...getNotificationsRetraite(data.retraites),
    ].sort((a, b) => a.jours - b.jours);
  }, [data]);

  const nbUrgent = notifications.filter((n) => n.statut === "eligible").length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-full hover:bg-green-50 text-green-800"
        aria-label="Notifications d'avancement et de retraite"
      >
        <FaBell className="text-lg" />
        {notifications.length > 0 && (
          <span
            className={`absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full text-[10px] flex items-center justify-center text-white ${
              nbUrgent > 0 ? "bg-red-600" : "bg-amber-500"
            }`}
          >
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-96 max-h-112 overflow-y-auto bg-white rounded-xl shadow-lg border border-gray-100 z-40">
          <div className="sticky top-0 bg-green-50 text-green-800 px-4 py-3 text-sm font-medium flex items-center justify-between">
            <span>Échéances à préparer</span>
            <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
              <FaTimes />
            </button>
          </div>

          {loading && <p className="p-4 text-sm text-gray-400">Chargement...</p>}

          {!loading && notifications.length === 0 && (
            <p className="p-4 text-sm text-gray-400">
              Aucune échéance dans les prochaines semaines.
            </p>
          )}

          <div className="divide-y divide-gray-100">
            {notifications.map((n) => {
              const Icone = ICONES_TYPE[n.type];
              return (
                <button
                  key={`${n.type}-${n.agentId}`}
                  onClick={() => {
                    setSelected(n);
                    setOpen(false);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-green-50 flex items-start gap-3"
                >
                  <Icone className="text-green-700 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{n.nom}</p>
                    <p className="text-xs text-gray-500">{LABELS_TYPE[n.type]}</p>
                  </div>
                  {n.statut === "eligible" ? (
                    <span className="flex items-center gap-1 text-xs text-red-600 shrink-0">
                      <FaExclamationTriangle /> Éligible
                    </span>
                  ) : (
                    <span className="text-xs text-amber-700 shrink-0">{n.jours} j</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selected && (
        <DocumentsChecklist
          open={true}
          onClose={() => setSelected(null)}
          type={selected.type}
          agentId={selected.agentId}
          nom={selected.nom}
          documents={selected.documents}
          statut={selected.statut}
          jours={selected.jours}
          echeance={selected.echeance}
        />
      )}
    </div>
  );
}