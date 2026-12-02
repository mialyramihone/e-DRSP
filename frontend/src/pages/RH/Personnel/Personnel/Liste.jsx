import { useEffect, useState } from "react";
import Skeleton from "../../../../components/Skeleton";
import {
  FaEye,
  FaEdit,
  FaTrashAlt,
  FaSpinner,
  FaInbox,
  FaExclamationTriangle,
  FaTimes,
  FaPrint,
  FaDownload,
  FaVenus,
  FaMars,
} from "react-icons/fa";

import Modifier from "./Modifier";
import { normalizeGenre } from "./Avatar";
import api from "../../../../lib/api";

export default function Liste({ search = "", filters = {} }) {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const agentsPerPage = 20;

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const all = [];
      let page = 1;
      let lastPage = 1;

      do {
        const { data } = await api.get("/agents", {
          params: { page, per_page: 500 },
        });

        if (Array.isArray(data)) {
          all.push(...data);
          break;
        }

        all.push(...(data.data || []));
        lastPage = data.last_page ?? 1;
        page++;
      } while (page <= lastPage);

      setAgents(all);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Erreur lors du chargement des agents");
    } finally {
      setLoading(false);
    }
  };

  const filteredAgents = agents.filter((agent) => {
    const term = search.toLowerCase();
    const nomComplet = `${agent.nom || ""} ${agent.prenom || ""}`.toLowerCase();
    const matchSearch =
      !term || nomComplet.includes(term) || (agent.matricule || "").toLowerCase().includes(term);
    const matchService =
      !filters.service || agent.service?.toLowerCase().includes(filters.service.toLowerCase());
    const matchStatut =
      !filters.statut ||
      agent.statutAdministratif?.toLowerCase().includes(filters.statut.toLowerCase());
    const matchRegion =
      !filters.region || agent.region?.toLowerCase().includes(filters.region.toLowerCase());
    return matchSearch && matchService && matchStatut && matchRegion;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filters]);

  const totalPages = Math.ceil(filteredAgents.length / agentsPerPage);
  const indexOfLastAgent = currentPage * agentsPerPage;
  const indexOfFirstAgent = indexOfLastAgent - agentsPerPage;
  const currentAgents = filteredAgents.slice(indexOfFirstAgent, indexOfLastAgent);

  const supprimer = async () => {
    if (!deleting) return;
    try {
      setSaving(true);
      await api.delete(`/agents/${deleting.id}`);
      setAgents((prev) => prev.filter((a) => a.id !== deleting.id));
      setDeleting(null);
    } catch (error) {
      console.error(error);
      setError("Erreur lors de la suppression");
    } finally {
      setSaving(false);
    }
  };

  const handleRefresh = async () => {
    await fetchAgents();
  };

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        <button
          onClick={fetchAgents}
          className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
        {loading ? (
          <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
        ) : (
          <>
            <span className="text-gray-500 dark:text-gray-400">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filteredAgents.length}</span> agent(s)
            </span>
            <span className="text-gray-500 dark:text-gray-400">
              Page <span className="font-semibold text-gray-700 dark:text-gray-300">{currentPage}</span> / {totalPages || 1}
            </span>
          </>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
            <tr>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Agent</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Matricule</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Service</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Statut</th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <Skeleton variant="table-rows" rows={8} cols={5} />
            ) : currentAgents.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                  <FaInbox className="mx-auto mb-2 w-6 h-6 text-gray-300 dark:text-gray-600" />
                  Aucun agent trouvé
                </td>
              </tr>
            ) : (
              currentAgents.map((agent) => {
                const genreNorm = normalizeGenre(agent.genre);
                return (
                  <tr key={agent.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            background:
                              genreNorm === "feminin"
                                ? "#ec4899"
                                : genreNorm === "masculin"
                                ? "#3b82f6"
                                : "#d1d5db",
                          }}
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                            <span className="truncate">
                              {agent.nom} {agent.prenom}
                            </span>
                            {genreNorm === "feminin" && <FaVenus className="text-pink-500 shrink-0 w-2.5 h-2.5" />}
                            {genreNorm === "masculin" && <FaMars className="text-blue-500 shrink-0 w-2.5 h-2.5" />}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {agent.fonction || "Sans fonction"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400 font-mono text-xs">
                      {agent.matricule || "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                      {agent.service || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatutBadge statut={agent.statutAdministratif} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setViewing(agent)}
                          className="p-1.5 rounded text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors"
                          title="Voir le dossier"
                        >
                          <FaEye className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setEditingId(agent.id)}
                          className="p-1.5 rounded text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors"
                          title="Modifier"
                        >
                          <FaEdit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setDeleting(agent)}
                          className="p-1.5 rounded text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                          title="Supprimer"
                        >
                          <FaTrashAlt className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!loading && totalPages > 1 && (
        <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ← Précédent
          </button>
          <button
            disabled={currentPage === totalPages || totalPages === 0}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Suivant →
          </button>
        </div>
      )}

      {viewing && <DossierView agent={viewing} onClose={() => setViewing(null)} />}

      {deleting && (
        <DeleteModal
          agent={deleting}
          saving={saving}
          onDelete={supprimer}
          onClose={() => setDeleting(null)}
        />
      )}

      {editingId && (
        <Modifier
          id={editingId}
          onClose={() => setEditingId(null)}
          onRefresh={handleRefresh}
        />
      )}
    </>
  );
}

function StatutBadge({ statut }) {
  if (!statut) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
        Non défini
      </span>
    );
  }

  const s = statut.toLowerCase();
  let cls = "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400";

  if (s.includes("titulaire") || s.includes("permanent") || s.includes("fonctionnaire") || s.includes("efa"))
    cls = "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  else if (s.includes("stagiaire")) cls = "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400";
  else if (s.includes("vacataire") || s.includes("contractuel") || s.includes("cdd"))
    cls = "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400";
  else if (s.includes("suspendu") || s.includes("disponibilite") || s.includes("disponibilité"))
    cls = "bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-400";
  else if (s.includes("retraite") || s.includes("retrait"))
    cls = "bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400";
  else if (s.includes("licencie") || s.includes("demission") || s.includes("révoqué"))
    cls = "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400";

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${cls}`}>
      {statut}
    </span>
  );
}

function DossierView({ agent, onClose }) {
  const handlePrint = () => window.print();

  const handleDownload = () => {
    const lines = [
      ["Nom", `${agent.nom || ""} ${agent.prenom || ""}`.trim() || "—"],
      ["Genre", agent.genre || "Non spécifié"],
      ["Matricule", agent.matricule || "—"],
      ["Fonction", agent.fonction || "—"],
      ["Service", agent.service || "—"],
      ["Région", agent.region || "—"],
      ["Téléphone", agent.telephone || "—"],
      ["Email", agent.email || "—"],
      ["Statut", agent.statutAdministratif || "—"],
    ];
    const content = [
      "DOSSIER DE L'AGENT",
      "==================",
      "",
      ...lines.map(([label, value]) => `${label.padEnd(12)} : ${value}`),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dossier_${agent.nom || "agent"}_${agent.prenom || ""}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const identity = [
    { label: "Matricule", value: agent.matricule },
    { label: "Genre", value: agent.genre },
    { label: "Date de naissance", value: agent.dateNaissance },
  ];

  const affectation = [
    { label: "Fonction", value: agent.fonction },
    { label: "Service", value: agent.service },
    { label: "Corps", value: agent.corps },
  ];

  const localisation = [
    { label: "Région", value: agent.region },
    { label: "District", value: agent.district },
    { label: "Commune", value: agent.commune },
  ];

  const contact = [
    { label: "Téléphone", value: agent.telephone },
    { label: "Email", value: agent.email },
  ];

  const Section = ({ title, items }) => {
    const visible = items.filter((i) => i.value);
    if (visible.length === 0) return null;
    return (
      <div>
        <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2">
          {title}
        </p>
        <div className="space-y-1">
          {visible.map((item, i) => (
            <div key={i} className="flex items-baseline justify-between gap-4 text-sm">
              <span className="text-gray-500 dark:text-gray-400 shrink-0">{item.label}</span>
              <span className="text-gray-800 dark:text-gray-200 text-right truncate">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-800" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 pt-6 pb-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold bg-emerald-600 shrink-0">
                {(agent.nom || "?").charAt(0).toUpperCase()}
                {(agent.prenom || "").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate">
                  {agent.nom} {agent.prenom}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                  {agent.fonction || "Sans fonction"}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors shrink-0">
              <FaTimes className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="px-6">
          <StatutBadge statut={agent.statutAdministratif} />
        </div>

        <div className="px-6 py-5 space-y-5 max-h-[55vh] overflow-y-auto">
          <Section title="Identité" items={identity} />
          <Section title="Affectation" items={affectation} />
          <Section title="Localisation" items={localisation} />
          <Section title="Contact" items={contact} />
        </div>

        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
          <button onClick={handlePrint} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <FaPrint className="w-3 h-3" />
            Imprimer
          </button>
          <button onClick={handleDownload} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors">
            <FaDownload className="w-3 h-3" />
            Télécharger
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ agent, onDelete, onClose, saving }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4 border border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
            <FaExclamationTriangle className="text-red-600 dark:text-red-400 w-3.5 h-3.5" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Confirmer la suppression</h3>
        </div>

        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Voulez-vous vraiment supprimer cet agent ?
          </p>
          <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-800">
            <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">
              {agent.nom} {agent.prenom}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5">
              {agent.matricule || "Sans matricule"}
            </p>
          </div>
          <p className="text-xs text-red-600 dark:text-red-400 mt-2">Cette action est irréversible.</p>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            Annuler
          </button>
          <button onClick={onDelete} disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50">
            {saving ? (
              <>
                <FaSpinner className="animate-spin w-3 h-3" />
                Suppression...
              </>
            ) : "Supprimer"}
          </button>
        </div>
      </div>
    </div>
  );
}