import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FaUserClock, FaCalendarCheck, FaClipboardCheck } from "react-icons/fa";
import AgentsStagiaires from "./AgentsStagiaires";
import Echeances from "./Echeances";
import Decisions from "./Decisions";

const TABS = [
  { id: "stagiaires", label: "Agents stagiaires", icon: FaUserClock },
  { id: "echeances", label: "Échéances", icon: FaCalendarCheck },
  { id: "decisions", label: "Décisions", icon: FaClipboardCheck },
];

export default function Titularisation() {
  const [params, setParams] = useSearchParams();
  const onglet = TABS.some((t) => t.id === params.get("onglet"))
    ? params.get("onglet")
    : "stagiaires";
  const [prefillAgent, setPrefillAgent] = useState(null);

  const goTo = (id) => setParams({ onglet: id });

  const handleTraiter = (agent) => {
    setPrefillAgent(agent);
    goTo("decisions");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* MENU DES SECTIONS */}
      <div className="sticky top-0 z-30 bg-gray-50/90 dark:bg-gray-950/90 backdrop-blur border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <nav className="flex gap-1 overflow-x-auto" aria-label="Sections titularisation">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = onglet === id;
              return (
                <button
                  key={id}
                  onClick={() => goTo(id)}
                  className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                      : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {onglet === "stagiaires" && <AgentsStagiaires />}
      {onglet === "echeances" && <Echeances onTraiter={handleTraiter} />}
      {onglet === "decisions" && (
        <Decisions
          prefillAgent={prefillAgent}
          onPrefillConsumed={() => setPrefillAgent(null)}
        />
      )}
    </div>
  );
}