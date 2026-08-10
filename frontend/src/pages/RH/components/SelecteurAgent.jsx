import React, { useState, useEffect, useRef, useMemo } from "react";
import { FaTimes, FaSearch } from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

/**
 * Sélecteur d'agent réutilisable avec recherche par nom/prénom/matricule.
 * Utilisé par Demandes.jsx et FormulaireAutorisationAbsence.jsx.
 */
export default function SelecteurAgent({ agents, loadingAgents, value, onSelect }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const agentSelectionne = agents.find((a) => String(a.id) === String(value));

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const resultats = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return agents;
    return agents.filter((a) => {
      const cible = `${a.nom ?? ""} ${a.prenom ?? ""} ${a.matricule ?? ""}`.toLowerCase();
      return cible.includes(q);
    });
  }, [agents, query]);

  function handleSelect(agent) {
    onSelect(agent.id);
    setQuery("");
    setOpen(false);
  }

  function handleClear() {
    onSelect("");
    setQuery("");
  }

  return (
    <div ref={containerRef} className="relative">
      {agentSelectionne ? (
        <div className="flex items-center justify-between border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
          <span className="text-sm text-gray-800">
            {agentSelectionne.nom} {agentSelectionne.prenom}
            {agentSelectionne.matricule && (
              <span className="text-xs text-gray-400 ml-1">
                ({agentSelectionne.matricule})
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="text-gray-400 hover:text-gray-600"
          >
            <FaTimes />
          </button>
        </div>
      ) : (
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            className={`${inputBase} pl-9`}
            placeholder={loadingAgents ? "Chargement des agents..." : "Rechercher un agent..."}
            value={query}
            disabled={loadingAgents}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
          />
        </div>
      )}

      {open && !agentSelectionne && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {resultats.length === 0 && (
            <div className="px-4 py-3 text-sm text-gray-400 text-center">
              Aucun agent trouvé
            </div>
          )}
          {resultats.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => handleSelect(a)}
              className="w-full flex items-center justify-between gap-2 px-4 py-2 text-sm text-left hover:bg-green-50"
            >
              <span className="text-gray-800">
                {a.nom} {a.prenom}
              </span>
              <span className="text-xs text-gray-400">
                {a.matricule || "sans matricule"}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}