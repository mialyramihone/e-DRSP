import { useState, useEffect, useRef } from "react";
import { FaSearch, FaUserCircle, FaTimes } from "react-icons/fa";
import api from "../lib/api";

export default function ComboboxAgent({ onSelect, value }) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      rechercherAgents(query);
    }, 300);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  async function rechercherAgents(search) {
    setLoading(true);
    setError(null);
    try {
      const params = { per_page: 20 };
      if (search.trim()) params.search = search.trim();

      const res = await api.get("/agents", { params });
      const json = res.data;
      setOptions(Array.isArray(json) ? json : json.data ?? []);
      setLoaded(true);
    } catch (e) {
      console.error("Erreur de recherche agent", e);
      setError(e.response?.data?.message || "Une erreur est survenue.");
      setOptions([]);
    } finally {
      setLoading(false);
    }
  }

  function handleFocus() {
    setOpen(true);
    if (!loaded) {
      rechercherAgents(query);
    }
  }

  function handleSelect(agent) {
    onSelect(agent);
    setQuery("");
    setOpen(false);
  }

  function handleClear() {
    onSelect(null);
    setQuery("");
    setOptions([]);
    setLoaded(false);
  }

  return (
    <div ref={containerRef} className="relative">
      {value ? (
        <div className="flex items-center justify-between border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
          <div className="flex items-center gap-2 text-sm text-gray-800">
            <FaUserCircle className="text-green-700" />
            <span>
              {value.nom} {value.prenom}
            </span>
            {value.matricule && (
              <span className="text-xs text-gray-400">
                ({value.matricule})
              </span>
            )}
          </div>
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
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
            placeholder="Rechercher un agent par nom, prénom ou matricule..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={handleFocus}
          />
        </div>
      )}

      {open && !value && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {loading && (
            <div className="px-4 py-3 text-sm text-gray-400 text-center">
              Chargement des agents...
            </div>
          )}

          {!loading && error && (
            <div className="px-4 py-3 text-sm text-red-600 text-center">
              {error}
            </div>
          )}

          {!loading && !error && options.length === 0 && (
            <div className="px-4 py-3 text-sm text-gray-400 text-center">
              Aucun agent trouvé dans le personnel
            </div>
          )}

          {!loading &&
            !error &&
            options.map((agent) => (
              <button
                key={agent.id}
                type="button"
                onClick={() => handleSelect(agent)}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left hover:bg-green-50"
              >
                <FaUserCircle className="text-green-700 shrink-0" />
                <span className="text-gray-800">
                  {agent.nom} {agent.prenom}
                </span>
                {agent.matricule && (
                  <span className="text-xs text-gray-400">
                    ({agent.matricule})
                  </span>
                )}
                {agent.service && (
                  <span className="text-xs text-gray-400 ml-auto">
                    {agent.service}
                  </span>
                )}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}