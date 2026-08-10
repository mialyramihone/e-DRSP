import { useState, useRef, useEffect } from "react";
import * as XLSX from "xlsx";
import Liste from "./Liste";
import Ajouter from "./Ajouter";
import { useReactToPrint } from "react-to-print";

import {
    FaUserTie,
    FaPlus,
    FaUpload,
    FaFileExcel,
    FaFilePdf,
    FaPrint,
    FaSyncAlt,
    FaSearch,
    FaTimes,
    FaFilter,
    FaUndo,
    FaDownload,
    FaChevronDown,
    FaSpinner,
    FaCheckCircle,
    FaExclamationTriangle,
} from "react-icons/fa";

const API_URL = "http://127.0.0.1:8000/api/agents";

const COL = {
    NUMERO: 0,
    REGION: 1,
    DISTRICT: 2,
    COMMUNE: 3,
    NOM_FS: 4,
    TYPE_FS: 5,
    SERVICE: 6,
    IM: 7,
    NOM_PRENOMS: 8,
    DATE_NAISSANCE: 9,
    GENRE: 10,
    DATE_ENTREE_ADMIN: 11,
    CATEGORIE_FONCTION: 12,
    SPECIALITE: 13,
    FONCTION: 14,
    CATEGORIE: 15,
    CLASSE: 16,
    ECHELON: 17,
    DATE_EFFET: 18,
    DATE_COMPLEMENTAIRE: 19, 
    CORPS: 20,
    STATUT: 21,
    DERNIERE_DISTINCTION: 22,
    DATE_OBTENTION: 23,
    TELEPHONE: 24,
    EMAIL: 25,
    OBSERVATIONS: 26,
};

function parseExcelDate(value) {
    if (!value) return null;

    if (value instanceof Date) {
        if (isNaN(value.getTime())) return null;
        return value.toISOString().slice(0, 10);
    }

    const str = String(value).trim();
    const match = str.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
    if (match) {
        let [, d, m, y] = match;
        if (y.length === 2) y = (parseInt(y, 10) > 50 ? "19" : "20") + y;
        d = d.padStart(2, "0");
        m = m.padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    return null;
}

function formatDateFR(iso) {
    if (!iso) return "";
    const [y, m, d] = String(iso).split("-");
    if (!y || !m || !d) return "";
    return `${d}/${m}/${y}`;
}

function splitNomPrenoms(fullName) {
    if (!fullName) return { nom: "", prenom: "" };
    const words = String(fullName).trim().split(/\s+/);
    const nomWords = [];
    let i = 0;

    while (
        i < words.length &&
        words[i] === words[i].toUpperCase() &&
        /[A-ZÀ-Ý]/.test(words[i])
    ) {
        nomWords.push(words[i]);
        i++;
    }

    if (nomWords.length === 0) {
        return { nom: words[0] || "", prenom: words.slice(1).join(" ") };
    }

    return { nom: nomWords.join(" "), prenom: words.slice(i).join(" ") };
}

function mapRowToAgent(row) {
    const get = (i) => {
        const v = row[i];
        return v === undefined || v === null ? "" : v;
    };

    const { nom, prenom } = splitNomPrenoms(get(COL.NOM_PRENOMS));

    const genreRaw = String(get(COL.GENRE)).trim().toUpperCase();
    const genre = genreRaw.startsWith("F") ? "F" : genreRaw.startsWith("M") ? "M" : null;

    return {
        region: get(COL.REGION) || "HAUTE MATSIATRA",
        district: get(COL.DISTRICT),
        commune: get(COL.COMMUNE),
        nom_formation_sanitaire: get(COL.NOM_FS),
        type_formation_sanitaire: get(COL.TYPE_FS),
        service: get(COL.SERVICE),
        matricule: String(get(COL.IM)).trim(),
        nom,
        prenom,
        date_naissance: parseExcelDate(get(COL.DATE_NAISSANCE)),
        genre,
        date_entree_administration: parseExcelDate(get(COL.DATE_ENTREE_ADMIN)),
        categorie_fonction: get(COL.CATEGORIE_FONCTION),
        specialite: get(COL.SPECIALITE),
        fonction: get(COL.FONCTION),
        categorie: get(COL.CATEGORIE),
        classe: String(get(COL.CLASSE)),
        echelon: String(get(COL.ECHELON)),
        date_effet: parseExcelDate(get(COL.DATE_EFFET)),
        date_complementaire: parseExcelDate(get(COL.DATE_COMPLEMENTAIRE)),
        corps: get(COL.CORPS),
        statut_administratif: get(COL.STATUT),
        derniere_distinction: get(COL.DERNIERE_DISTINCTION),
        date_obtention: parseExcelDate(get(COL.DATE_OBTENTION)),
        telephone: String(get(COL.TELEPHONE)).trim(),
        email: get(COL.EMAIL),
        observations: get(COL.OBSERVATIONS),
    };
}

/* ------------------------------------------------------------------ */

export default function Personnel() {
    const [openModal, setOpenModal] = useState(false);
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState({
        search: "",
        service: "",
        statut: "",
        region: ""
    });
    const [showFilters, setShowFilters] = useState(false);
    const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const [importing, setImporting] = useState(false);
    const [importResult, setImportResult] = useState(null);
    const fileInputRef = useRef(null);

    const menuRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setIsExportMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const resetFilters = () => {
        setFilters({ search: "", service: "", statut: "", region: "" });
        setSearch("");
    };

    const activeFilterCount = Object.values(filters).filter(v => v).length;

    const componentRef = useRef();
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
    });

    /* ---------------------------- IMPORT ---------------------------- */

    const handleImportClick = () => fileInputRef.current?.click();

    const handleFileSelected = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        setImporting(true);
        setImportResult(null);

        try {
            const buffer = await file.arrayBuffer();
            const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];

           
            const rawRows = XLSX.utils.sheet_to_json(sheet, {
                header: 1,
                defval: "",
                range: 1,
            });

            const agents = rawRows
                .map(mapRowToAgent)
                .filter(a => a.nom || a.prenom || a.matricule);

            if (agents.length === 0) {
                setImportResult({ message: "Aucune ligne exploitable trouvée dans le fichier.", errors: [] });
                return;
            }

            const res = await fetch(`${API_URL}/import`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({ agents }),
            });

            const json = await res.json().catch(() => ({}));

            if (!res.ok && res.status !== 207) {
                throw new Error(json.message || `Erreur serveur (${res.status})`);
            }

            setImportResult(json);
            setRefreshKey(k => k + 1);
        } catch (err) {
            setImportResult({ message: err.message || "Échec de l'import.", errors: [] });
        } finally {
            setImporting(false);
        }
    };

    /* ---------------------------- EXPORT ---------------------------- */

    const handleExportExcel = async () => {
        setIsExportMenuOpen(false);
        try {
            const res = await fetch(API_URL);
            const json = await res.json();
            const data = Array.isArray(json) ? json : json.data || [];

            const rows = data.map((a) => ({
                "REGION": a.region || "",
                "DISTRICT": a.district || "",
                "COMMUNE D'IMPLANTATION DE LA FORMATION SANITAIRE": a.commune || "",
                "NOM DE LA FORMATION SANITAIRE": a.nomFormationSanitaire || "",
                "TYPE DE FORMATION SANITAIRE": a.typeFormationSanitaire || "",
                "SERVICE": a.service || "",
                "IM": a.matricule || "",
                "NOM ET PRÉNOMS": `${a.nom || ""} ${a.prenom || ""}`.trim(),
                "DATE DE NAISSANCE (JJ/MM/AA)": formatDateFR(a.dateNaissance),
                "GENRE (M/F)": a.genre || "",
                "DATE D'ENTRÉE DANS L'ADMINISTRATION (JJ/MM/AA)": formatDateFR(a.dateEntreeAdmin),
                "CATÉGORIE DE FONCTION": a.categorieFonction || "",
                "SPÉCIALITÉ": a.specialite || "",
                "FONCTION": a.fonction || "",
                "CATÉGORIE": a.categorie || "",
                "CLASSE": a.classe || "",
                "ECHELON": a.echelon || "",
                "DATE D'EFFET": formatDateFR(a.dateEffet),
                "COLONNE SANS NOM (à préciser)": formatDateFR(a.dateComplementaire),
                "CORPS": a.corps || "",
                "STATUT": a.statutAdministratif || "",
                "DERNIÈRE DISTINCTION": a.derniereDistinction || "",
                "DATE D'OBTENTION": formatDateFR(a.dateObtention),
                "TÉLÉPHONE": a.telephone || "",
                "ADRESSE MAIL": a.email || "",
                "OBSERVATIONS": a.observations || "",
            }));

            const worksheet = XLSX.utils.json_to_sheet(rows);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Agents");
            XLSX.writeFile(workbook, `agents_drsp_${Date.now()}.xlsx`);
        } catch (err) {
            console.error(err);
            alert("Erreur lors de l'export Excel.");
        } finally {
            setIsExportMenuOpen(false);
        }
    };

    return (
        <div className="p-4 space-y-4">
            <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={handleFileSelected}
            />

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                        <div className="bg-green-900 p-2.5 rounded-xl shadow-sm">
                            <FaUserTie className="text-white" size={16} />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-gray-900">
                                Gestion du personnel
                            </h1>
                            <p className="text-xs text-gray-500">
                                Ajouter, importer et gérer les fiches du personnel
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            title="Importer un fichier Excel"
                            onClick={handleImportClick}
                            disabled={importing}
                            className="border border-gray-200 text-gray-600 p-2 rounded-lg hover:bg-gray-50 hover:text-green-900 hover:border-green-900/30 transition-colors disabled:opacity-50"
                        >
                            {importing ? <FaSpinner className="animate-spin" size={12} /> : <FaUpload size={12} />}
                        </button>

                        <button
                            title="Actualiser la liste"
                            onClick={() => setRefreshKey(k => k + 1)}
                            className="border border-gray-200 text-gray-600 p-2 rounded-lg hover:bg-gray-50 hover:text-green-900 hover:border-green-900/30 transition-colors"
                        >
                            <FaSyncAlt size={12} />
                        </button>

                        <div className="w-px h-6 bg-gray-200 mx-1" />

                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => setIsExportMenuOpen(v => !v)}
                                className="border border-gray-200 text-gray-600 px-3 py-2 rounded-lg flex gap-1.5 items-center text-xs font-medium hover:bg-gray-50 hover:text-green-900 hover:border-green-900/30 transition-colors"
                            >
                                <FaDownload size={11} />
                                Exporter
                                <FaChevronDown size={9} className={`transition-transform ${isExportMenuOpen ? "rotate-180" : ""}`} />
                            </button>

                            {isExportMenuOpen && (
                                <div className="absolute right-0 mt-1.5 w-48 bg-white border border-gray-100 rounded-xl shadow-lg z-20 overflow-hidden animate-fadeIn">
                                    <button
                                        onClick={handleExportExcel}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-green-50 transition-colors text-left text-xs"
                                    >
                                        <FaFileExcel className="text-green-600" size={12} />
                                        Exporter en Excel
                                    </button>
                                    <button className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-green-50 transition-colors text-left text-xs border-t border-gray-100">
                                        <FaFilePdf className="text-red-600" size={12} />
                                        Exporter en PDF
                                    </button>
                                    <button
                                        onClick={handlePrint}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-green-50 transition-colors text-left text-xs border-t border-gray-100"
                                    >
                                        <FaPrint className="text-blue-600" size={12} />
                                        Imprimer
                                    </button>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => setOpenModal(true)}
                            className="bg-green-900 text-white px-3 py-2 rounded-lg flex gap-1.5 items-center text-xs font-medium hover:bg-green-800 active:scale-[0.98] transition-all shadow-sm"
                        >
                            <FaPlus size={11} />
                            Ajouter un agent
                        </button>
                    </div>
                </div>

                {importResult && (
                    <div className={`mt-3 rounded-lg border p-3 text-xs ${
                        importResult.errors?.length ? "bg-orange-50 border-orange-200 text-orange-800" : "bg-green-50 border-green-200 text-green-800"
                    }`}>
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2">
                                {importResult.errors?.length ? (
                                    <FaExclamationTriangle className="mt-0.5 shrink-0" size={12} />
                                ) : (
                                    <FaCheckCircle className="mt-0.5 shrink-0" size={12} />
                                )}
                                <div>
                                    <p className="font-medium">{importResult.message}</p>
                                    {importResult.errors?.length > 0 && (
                                        <ul className="mt-1 space-y-0.5 list-disc list-inside">
                                            {importResult.errors.slice(0, 8).map((e, i) => (
                                                <li key={i}>
                                                    Ligne {e.ligne}{e.agent ? ` (${e.agent})` : ""} : {e.erreurs?.join(" ")}
                                                </li>
                                            ))}
                                            {importResult.errors.length > 8 && (
                                                <li>… et {importResult.errors.length - 8} autre(s) erreur(s).</li>
                                            )}
                                        </ul>
                                    )}
                                </div>
                            </div>
                            <button onClick={() => setImportResult(null)} className="shrink-0">
                                <FaTimes size={12} />
                            </button>
                        </div>
                    </div>
                )}

                <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex flex-wrap gap-2 items-center">
                        <div className="relative flex-1 min-w-40">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={12} />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setFilters(prev => ({ ...prev, search: e.target.value }));
                                }}
                                placeholder="Rechercher un agent par nom, prénom ou matricule..."
                                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-900/20 focus:border-green-900 transition-all"
                            />
                        </div>

                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                                showFilters || activeFilterCount > 0
                                    ? "bg-green-900 text-white border-green-900"
                                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                            }`}
                        >
                            <FaFilter size={10} />
                            Filtres
                            {activeFilterCount > 0 && (
                                <span className="bg-white text-green-900 text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>

                        {activeFilterCount > 0 && (
                            <button
                                onClick={resetFilters}
                                className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
                            >
                                <FaUndo size={10} />
                                Réinitialiser
                            </button>
                        )}
                    </div>

                    {showFilters && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                            <div>
                                <label className="block text-[10px] font-medium text-gray-600 mb-0.5">
                                    Service
                                </label>
                                <input
                                    type="text"
                                    value={filters.service}
                                    onChange={(e) => setFilters(prev => ({ ...prev, service: e.target.value }))}
                                    placeholder="Filtrer par service..."
                                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-900/20"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-medium text-gray-600 mb-0.5">
                                    Statut
                                </label>
                                <input
                                    type="text"
                                    value={filters.statut}
                                    onChange={(e) => setFilters(prev => ({ ...prev, statut: e.target.value }))}
                                    placeholder="Filtrer par statut..."
                                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-900/20"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-medium text-gray-600 mb-0.5">
                                    Région
                                </label>
                                <input
                                    type="text"
                                    value={filters.region}
                                    onChange={(e) => setFilters(prev => ({ ...prev, region: e.target.value }))}
                                    placeholder="Filtrer par région..."
                                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-900/20"
                                />
                            </div>
                            <div className="flex items-end">
                                <button
                                    onClick={resetFilters}
                                    className="w-full px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-300 transition"
                                >
                                    Effacer tous les filtres
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden" ref={componentRef}>
                <Liste key={refreshKey} search={search} filters={filters} />
            </div>

            {openModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
                    <div className="bg-white rounded-xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-lg">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="bg-green-100 p-2 rounded-lg">
                                    <FaUserTie className="text-green-800" size={14} />
                                </div>
                                <h2 className="text-base font-bold text-gray-900">
                                    Nouvel agent
                                </h2>
                            </div>
                            <button
                                onClick={() => setOpenModal(false)}
                                className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-1.5 rounded-lg transition-colors"
                            >
                                <FaTimes size={14} />
                            </button>
                        </div>
                        <div className="overflow-y-auto p-4">
                            <Ajouter onClose={() => { setOpenModal(false); setRefreshKey(k => k + 1); }} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}