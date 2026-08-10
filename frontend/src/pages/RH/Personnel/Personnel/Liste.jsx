import { useEffect, useState } from "react";
import {
    FaEye,
    FaEdit,
    FaTrashAlt,
    FaSpinner,
    FaInbox,
    FaExclamationTriangle,
    FaTimes,
    FaBriefcase,
    FaMapMarkerAlt,
    FaPhone,
    FaEnvelope,
    FaPrint,
    FaDownload,
    FaVenus,
    FaMars,
} from "react-icons/fa";

import Modifier from "./Modifier";
import Avatar, { normalizeGenre } from "./Avatar";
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
            const response = await api.get('/agents');
            const data = response.data;
            const agentsData = Array.isArray(data) ? data : data.data || [];
            setAgents(agentsData);
            setError(null);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Erreur lors du chargement des agents");
        } finally {
            setLoading(false);
        }
    };

    const filteredAgents = agents.filter(agent => {
        const term = search.toLowerCase();
        const nomComplet = `${agent.nom || ""} ${agent.prenom || ""}`.toLowerCase();
        const matchSearch =
            !term ||
            nomComplet.includes(term) ||
            (agent.matricule || "").toLowerCase().includes(term);
        const matchService =
            !filters.service ||
            agent.service?.toLowerCase().includes(filters.service.toLowerCase());
        const matchStatut =
            !filters.statut ||
            agent.statutAdministratif?.toLowerCase().includes(filters.statut.toLowerCase());
        const matchRegion =
            !filters.region ||
            agent.region?.toLowerCase().includes(filters.region.toLowerCase());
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
            setAgents(prev => prev.filter(a => a.id !== deleting.id));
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

    if (loading) {
        return (
            <div className="flex justify-center py-12 text-gray-400 gap-1.5 text-sm">
                <FaSpinner className="animate-spin" size={14} />
                Chargement...
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center text-red-500 py-8 text-sm">
                {error}
                <button
                    onClick={fetchAgents}
                    className="block mx-auto mt-4 px-4 py-2 bg-green-900 text-white rounded-lg hover:bg-green-800"
                >
                    Réessayer
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="px-4 py-2 text-xs text-gray-400 bg-gray-50 border-b">
                {filteredAgents.length} agent(s) trouvé(s)
            </div>

            <div className="flex justify-between items-center px-4 py-3 bg-gray-50 border-b">
                <span className="text-xs text-gray-500">
                    Page {currentPage} / {totalPages}
                    {" - "}
                    {filteredAgents.length} agents
                </span>

                <div className="flex gap-2">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                        className="px-3 py-1 text-xs bg-white border rounded disabled:opacity-40"
                    >
                        ← Précédent
                    </button>
                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                        className="px-3 py-1 text-xs bg-white border rounded disabled:opacity-40"
                    >
                        Suivant →
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-green-900 text-white">
                        <tr>
                            <th className="p-3 text-left font-medium">Agent</th>
                            <th className="p-3 text-left font-medium">Matricule</th>
                            <th className="p-3 text-left font-medium">Service</th>
                            <th className="p-3 text-left font-medium">Statut</th>
                            <th className="p-3 text-right font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentAgents.length > 0 ?
                            currentAgents.map(agent => {
                                const genreNorm = normalizeGenre(agent.genre);
                                return (
                                    <tr key={agent.id} className="border-b hover:bg-gray-50 transition">
                                        <td className="p-3">
                                            <div className="flex items-center gap-3">
                                                <Avatar
                                                    nom={agent.nom}
                                                    prenom={agent.prenom}
                                                    genre={agent.genre}
                                                    size="sm"
                                                />
                                                <div>
                                                    <p className="font-medium text-sm">
                                                        {agent.nom} {agent.prenom}
                                                        {genreNorm === 'feminin' && (
                                                            <FaVenus className="inline ml-1 text-pink-500" size={12} />
                                                        )}
                                                        {genreNorm === 'masculin' && (
                                                            <FaMars className="inline ml-1 text-blue-500" size={12} />
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {agent.fonction || "Sans fonction"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-3">{agent.matricule || "—"}</td>
                                        <td className="p-3">{agent.service || "—"}</td>
                                        <td className="p-3">
                                            <StatutBadge statut={agent.statutAdministratif} />
                                        </td>
                                        <td className="p-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => setViewing(agent)}
                                                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                                                    title="Voir le dossier"
                                                >
                                                    <FaEye size={14} />
                                                </button>
                                                <button
                                                    onClick={() => setEditingId(agent.id)}
                                                    className="p-2 hover:bg-green-50 text-green-600 rounded-lg transition"
                                                    title="Modifier"
                                                >
                                                    <FaEdit size={14} />
                                                </button>
                                                <button
                                                    onClick={() => setDeleting(agent)}
                                                    className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition"
                                                    title="Supprimer"
                                                >
                                                    <FaTrashAlt size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                            :
                            (
                                <tr>
                                    <td colSpan="5" className="py-14 text-center text-gray-400">
                                        <FaInbox className="mx-auto mb-2" size={28} />
                                        Aucun agent trouvé
                                    </td>
                                </tr>
                            )
                        }
                    </tbody>
                </table>
            </div>

            {viewing && <DossierView agent={viewing} onClose={() => setViewing(null)} />}
            {deleting && <DeleteModal agent={deleting} saving={saving} onDelete={supprimer} onClose={() => setDeleting(null)} />}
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
            <span className="px-2 py-0.5 rounded-full text-[11px] bg-gray-100 text-gray-500">
                Non défini
            </span>
        );
    }

    const statutLower = statut.toLowerCase();
    let bgColor = "bg-gray-100";
    let textColor = "text-gray-700";

    if (statutLower.includes("titulaire") || statutLower.includes("permanent") || statutLower.includes("fonctionnaire") || statutLower.includes("efa")) {
        bgColor = "bg-green-100";
        textColor = "text-green-700";
    } else if (statutLower.includes("stagiaire")) {
        bgColor = "bg-yellow-100";
        textColor = "text-yellow-700";
    } else if (statutLower.includes("vacataire") || statutLower.includes("contractuel") || statutLower.includes("cdd")) {
        bgColor = "bg-blue-100";
        textColor = "text-blue-700";
    } else if (statutLower.includes("suspendu") || statutLower.includes("disponibilite") || statutLower.includes("disponibilité")) {
        bgColor = "bg-orange-100";
        textColor = "text-orange-700";
    } else if (statutLower.includes("retraite") || statutLower.includes("retrait")) {
        bgColor = "bg-purple-100";
        textColor = "text-purple-700";
    } else if (statutLower.includes("licencie") || statutLower.includes("demission") || statutLower.includes("révoqué")) {
        bgColor = "bg-red-100";
        textColor = "text-red-700";
    } else if (statutLower.includes("agent communal")) {
        bgColor = "bg-blue-100";
        textColor = "text-blue-700";
    }

    return (
        <span className={`px-2 py-0.5 rounded-full text-[11px] ${bgColor} ${textColor}`}>
            {statut}
        </span>
    );
}

function DossierView({ agent, onClose }) {
    const genreNorm = normalizeGenre(agent.genre);

    const handlePrint = () => {
        window.print();
    };

    const handleDownload = () => {
        const content = `
Dossier de l'agent
==================
Nom: ${agent.nom} ${agent.prenom}
Genre: ${agent.genre || "Non spécifié"}
Matricule: ${agent.matricule || "—"}
Fonction: ${agent.fonction || "—"}
Service: ${agent.service || "—"}
Région: ${agent.region || "—"}
Téléphone: ${agent.telephone || "—"}
Email: ${agent.email || "—"}
Statut: ${agent.statutAdministratif || "—"}
        `;

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dossier_${agent.nom}_${agent.prenom}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const getGenderColors = () => {
        if (genreNorm === 'feminin') {
            return {
                bg: 'bg-pink-600',
                light: 'bg-pink-100',
                border: 'border-pink-300',
                icon: <FaVenus className="text-pink-600" size={16} />
            };
        }
        if (genreNorm === 'masculin') {
            return {
                bg: 'bg-blue-600',
                light: 'bg-blue-100',
                border: 'border-blue-300',
                icon: <FaMars className="text-blue-600" size={16} />
            };
        }
        return {
            bg: 'bg-green-600',
            light: 'bg-green-100',
            border: 'border-green-300',
            icon: null
        };
    };

    const genderColors = getGenderColors();

    const getStatusColor = () => {
        if (!agent.statutAdministratif) return "bg-green-600";
        const statut = agent.statutAdministratif.toLowerCase();
        if (statut.includes("titulaire") || statut.includes("permanent") || statut.includes("fonctionnaire")) {
            return "bg-green-600";
        }
        if (statut.includes("stagiaire")) {
            return "bg-yellow-500";
        }
        if (statut.includes("vacataire") || statut.includes("contractuel")) {
            return "bg-blue-600";
        }
        if (statut.includes("retraite")) {
            return "bg-purple-600";
        }
        return "bg-green-600";
    };

    const statusColor = getStatusColor();

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="relative w-100 bg-white rounded-2xl shadow-2xl overflow-hidden">
                <div className={`w-full h-24 ${genderColors.bg} relative`}>
                    <div className="absolute top-3 left-3 text-white/80">
                        {genderColors.icon}
                    </div>
                    <button
                        onClick={onClose}
                        className="absolute top-3 right-3 text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-lg transition-colors"
                    >
                        <FaTimes size={16} />
                    </button>
                </div>

                <div className="flex justify-center -mt-12 relative z-10">
                    <div className={`rounded-full ${genderColors.light} border-4 ${genderColors.border} shadow-lg`}>
                        <Avatar
                            nom={agent.nom}
                            prenom={agent.prenom}
                            genre={agent.genre}
                            size="lg"
                        />
                    </div>
                </div>

                <div className="px-6 pb-6">
                    <div className="text-center mt-2">
                        <h3 className="text-xl font-bold text-gray-900 flex items-center justify-center gap-2">
                            {agent.nom} {agent.prenom}
                            <span className={genreNorm === 'feminin' ? 'text-pink-500' : genreNorm === 'masculin' ? 'text-blue-500' : 'text-gray-400'}>
                                {genreNorm === 'feminin' && <FaVenus size={14} />}
                                {genreNorm === 'masculin' && <FaMars size={14} />}
                            </span>
                        </h3>
                        <p className="text-sm text-gray-500">
                            {agent.fonction || "Sans fonction"}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Matricule: {agent.matricule || "—"}
                        </p>
                    </div>

                    <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                        <div className="flex items-center gap-3 text-sm">
                            <FaBriefcase className="text-gray-400" size={14} />
                            <span className="text-gray-700">Service: {agent.service || "—"}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <FaMapMarkerAlt className="text-gray-400" size={14} />
                            <span className="text-gray-700">Région: {agent.region || "—"}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <FaPhone className="text-gray-400" size={14} />
                            <span className="text-gray-700">{agent.telephone || "—"}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <FaEnvelope className="text-gray-400" size={14} />
                            <span className="text-gray-700 truncate">{agent.email || "—"}</span>
                        </div>
                    </div>

                    <div className="mt-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Statut administratif</span>
                            <StatutBadge statut={agent.statutAdministratif} />
                        </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                        <button
                            onClick={handlePrint}
                            className={`flex-1 py-2.5 ${statusColor} text-white rounded-xl text-sm font-semibold hover:brightness-110 transition-all shadow-sm flex items-center justify-center gap-2`}
                        >
                            <FaPrint size={13} />
                            Imprimer
                        </button>
                        <button
                            onClick={handleDownload}
                            className={`flex-1 py-2.5 ${statusColor} text-white rounded-xl text-sm font-semibold hover:brightness-110 transition-all shadow-sm flex items-center justify-center gap-2`}
                        >
                            <FaDownload size={13} />
                            Télécharger
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function DeleteModal({ agent, onDelete, onClose, saving }) {
    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-white rounded-xl p-5 w-full max-w-md shadow-lg">
                <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                    <div className="bg-red-100 p-2 rounded-lg">
                        <FaExclamationTriangle className="text-red-600" size={14} />
                    </div>
                    <h3 className="font-bold text-base text-gray-900">Confirmer la suppression</h3>
                </div>

                <div className="py-4 text-center">
                    <p className="text-sm text-gray-600">
                        Êtes-vous sûr de vouloir supprimer l'agent :
                    </p>
                    <p className="font-bold text-gray-900 mt-1">
                        {agent.nom} {agent.prenom}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                        {agent.matricule || "Sans matricule"}
                    </p>
                </div>

                <div className="flex gap-3 border-t border-gray-100 pt-3">
                    <button
                        onClick={onClose}
                        className="flex-1 border border-gray-200 rounded-lg p-2 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={onDelete}
                        disabled={saving}
                        className="flex-1 bg-red-600 text-white rounded-lg p-2 text-xs font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-1.5"
                    >
                        {saving ? (
                            <>
                                <FaSpinner className="animate-spin" size={12} />
                                Suppression...
                            </>
                        ) : "Supprimer"}
                    </button>
                </div>
            </div>
        </div>
    );
}