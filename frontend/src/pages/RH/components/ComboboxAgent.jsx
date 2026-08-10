import React, { useState, useEffect, useRef } from "react";
import { FaSearch, FaUserCircle, FaTimes, FaChevronDown } from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

/**
 * ComboboxAgent
 * Composant partagé de recherche/sélection d'un agent, utilisé dans tous
 * les modules RH (Discipline, Positions, Titularisation, Avancement,
 * Congés, Ordre National, Pension...).
 *
 * Props :
 * - value      : agent actuellement sélectionné ({ id, nom, prenom, im, corps,
 *                cadreEchelle, grade, poste, ... }) ou null
 * - onSelect   : (agent) => void — appelé avec l'objet agent complet
 * - placeholder: texte du champ de recherche (optionnel)
 * - disabled   : désactive le composant (optionnel)
 *
 * Le composant ne fait que la recherche + sélection. L'auto-population des
 * champs en lecture seule (corps, grade, cadre/échelle...) est à la charge
 * du formulaire parent, qui lit directement les propriétés de `value`.
 */
export default function ComboboxAgent({
  value,
  onSelect,
  placeholder = "Rechercher un agent (nom, IM...)",
  disabled = false,
}) {
  const [query, setQuery] = useState("");
  const [resultats, setResultats] = useState([]);
  const [ouvert, setOuvert] = useState(false);
  const [chargement, setChargement] = useState(false);
  const conteneurRef = useRef(null);

  useEffect(() => {
    function fermerSiExterieur(e) {
      if (conteneurRef.current && !conteneurRef.current.contains(e.target)) {
        setOuvert(false);
      }
    }
    document.addEventListener("mousedown", fermerSiExterieur);
    return () => document.removeEventListener("mousedown", fermerSiExterieur);
  }, []);

  useEffect(() => {
    if (!query || query.length < 2) {
      setResultats([]);
      return;
    }
    const delai = setTimeout(() => rechercherAgents(query), 300);
    return () => clearTimeout(delai);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  async function rechercherAgents(q) {
    setChargement(true);
    try {
      const res = await fetch(`/api/personnel/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResultats(data);
    } catch (e) {
      console.error("Erreur de recherche d'agent", e);
      setResultats([]);
    } finally {
      setChargement(false);
    }
  }

  function selectionner(agent) {
    onSelect(agent);
    setQuery("");
    setResultats([]);
    setOuvert(false);
  }

  function reinitialiser() {
    onSelect(null);
    setQuery("");
  }

  if (value) {
    return (
      <div className="flex items-center justify-between border border-gray-300 rounded-lg px-3 py-2 bg-green-50">
        <div className="flex items-center gap-2">
          <FaUserCircle className="text-green-700" />
          <div>
            <p className="text-sm font-medium text-gray-800">
              {value.nom} {value.prenom}
            </p>
            {(value.im || value.corps) && (
              <p className="text-xs text-gray-500">
                {value.im && `IM ${value.im}`}
                {value.im && value.corps && " · "}
                {value.corps}
              </p>
            )}
          </div>
        </div>
        {!disabled && (
          <button
            type="button"
            onClick={reinitialiser}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Changer d'agent"
          >
            <FaTimes />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative" ref={conteneurRef}>
      <div className="relative">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
        <input
          className={`${inputBase} pl-8 pr-8`}
          placeholder={placeholder}
          value={query}
          disabled={disabled}
          onChange={(e) => {
            setQuery(e.target.value);
            setOuvert(true);
          }}
          onFocus={() => setOuvert(true)}
        />
        <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 text-xs" />
      </div>

      {ouvert && query.length >= 2 && (
        <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
          {chargement && (
            <p className="px-4 py-3 text-sm text-gray-400">Recherche...</p>
          )}
          {!chargement && resultats.length === 0 && (
            <p className="px-4 py-3 text-sm text-gray-400">
              Aucun agent trouvé
            </p>
          )}
          {!chargement &&
            resultats.map((agent) => (
              <button
                key={agent.id}
                type="button"
                onClick={() => selectionner(agent)}
                className="w-full text-left px-4 py-2 text-sm hover:bg-green-50 flex items-center gap-2"
              >
                <FaUserCircle className="text-gray-400" />
                <div>
                  <p className="font-medium text-gray-800">
                    {agent.nom} {agent.prenom}
                  </p>
                  <p className="text-xs text-gray-500">
                    {agent.im && `IM ${agent.im}`}
                    {agent.im && agent.corps && " · "}
                    {agent.corps}
                  </p>
                </div>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}