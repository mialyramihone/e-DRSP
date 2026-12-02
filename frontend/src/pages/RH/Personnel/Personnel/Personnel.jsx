import { useState, useRef, useEffect } from "react";
import * as XLSX from "xlsx";
import Liste from "./Liste";
import Ajouter from "./Ajouter";
import { useReactToPrint } from "react-to-print";
import api from "../../../../lib/api";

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

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const IMPORT_BATCH_SIZE = 50;

const fetchAllAgents = async () => {
  const all = [];
  let page = 1;
  let lastPage = 1;

  do {
    const { data } = await api.get("/agents", {
      params: { page, per_page: 500 },
    });

    if (Array.isArray(data)) return data;

    all.push(...(data.data || []));
    lastPage = data.last_page ?? 1;
    page++;
  } while (page <= lastPage);

  return all;
};

const COL = {
  NUMERO: 0, REGION: 1, DISTRICT: 2, COMMUNE: 3, NOM_FS: 4, TYPE_FS: 5,
  SERVICE: 6, IM: 7, NOM_PRENOMS: 8, DATE_NAISSANCE: 9, GENRE: 10,
  DATE_ENTREE_ADMIN: 11, CATEGORIE_FONCTION: 12, SPECIALITE: 13, FONCTION: 14,
  CATEGORIE: 15, CLASSE: 16, ECHELON: 17, DATE_EFFET: 18,
  DATE_COMPLEMENTAIRE: 19, CORPS: 20, STATUT: 21, DERNIERE_DISTINCTION: 22,
  DATE_OBTENTION: 23, TELEPHONE: 24, EMAIL: 25, OBSERVATIONS: 26,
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

  if (words.length === 1) return { nom: words[0], prenom: "" };

  const nomWords = [];
  let i = 0;
  while (i < words.length && words[i] === words[i].toUpperCase() && /[A-ZÀ-Ý]/.test(words[i])) {
    nomWords.push(words[i]);
    i++;
  }

  if (nomWords.length === 0 || nomWords.length === words.length) {
    return { nom: words[0], prenom: words.slice(1).join(" ") };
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
    nom, prenom,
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

function FilterField({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputBase}
      />
    </div>
  );
}

export default function Personnel() {
  const [openModal, setOpenModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ search: "", service: "", statut: "", region: "" });
  const [showFilters, setShowFilters] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setIsExportMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const resetFilters = () => {
    setFilters({ search: "", service: "", statut: "", region: "" });
    setSearch("");
  };

  const activeFilterCount = Object.values(filters).filter((v) => v).length;

  const componentRef = useRef();
  const handlePrint = useReactToPrint({ content: () => componentRef.current });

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
      const rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", range: 1 });
      const agents = rawRows.map(mapRowToAgent).filter((a) => a.nom || a.prenom || a.matricule);

      if (agents.length === 0) {
        setImportResult({ message: "Aucune ligne exploitable trouvée dans le fichier.", errors: [] });
        return;
      }

      let created = 0;
      let duplicates = 0;
      const allErrors = [];

      for (let i = 0; i < agents.length; i += IMPORT_BATCH_SIZE) {
        const batch = agents.slice(i, i + IMPORT_BATCH_SIZE);

        const { data: json } = await api.post("/agents/import", { agents: batch });

        created += json.created ?? 0;
        duplicates += json.duplicates ?? 0;

        (json.errors || []).forEach((err) =>
          allErrors.push({
            ...err,
            ligne: typeof err.ligne === "number" ? err.ligne + i : err.ligne,
          })
        );
      }

      const otherErrors = allErrors.length - duplicates;
      let message = `${created} agent(s) importé(s) sur ${agents.length}`;
      if (duplicates > 0) message += `, ${duplicates} doublon(s)`;
      if (otherErrors > 0) message += `, ${otherErrors} ligne(s) en erreur`;
      message += ".";

      if (allErrors.length > 0) {
        console.table(
          allErrors.map((e) => ({
            ligne: e.ligne,
            agent: e.agent,
            erreurs: e.erreurs?.join(" | "),
          }))
        );
      }

      setImportResult({ message, errors: allErrors });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error(err);
      const apiMsg = err.response?.data?.message;
      const apiDetail = err.response?.data?.error;
      setImportResult({
        message:
          (apiMsg ? `${apiMsg}${apiDetail ? " : " + apiDetail : ""}` : null) ||
          err.message ||
          "Échec de l'import.",
        errors: [],
      });
    } finally {
      setImporting(false);
    }
  };

  const handleExportExcel = async () => {
    setIsExportMenuOpen(false);
    try {
      const data = await fetchAllAgents();

      const rows = data.map((a) => ({
        REGION: a.region || "",
        DISTRICT: a.district || "",
        "COMMUNE D'IMPLANTATION DE LA FORMATION SANITAIRE": a.commune || "",
        "NOM DE LA FORMATION SANITAIRE": a.nomFormationSanitaire || "",
        "TYPE DE FORMATION SANITAIRE": a.typeFormationSanitaire || "",
        SERVICE: a.service || "",
        IM: a.matricule || "",
        "NOM ET PRÉNOMS": `${a.nom || ""} ${a.prenom || ""}`.trim(),
        "DATE DE NAISSANCE (JJ/MM/AA)": formatDateFR(a.dateNaissance),
        "GENRE (M/F)": a.genre || "",
        "DATE D'ENTRÉE DANS L'ADMINISTRATION (JJ/MM/AA)": formatDateFR(a.dateEntreeAdmin),
        "CATÉGORIE DE FONCTION": a.categorieFonction || "",
        SPÉCIALITÉ: a.specialite || "",
        FONCTION: a.fonction || "",
        CATÉGORIE: a.categorie || "",
        CLASSE: a.classe || "",
        ECHELON: a.echelon || "",
        "DATE D'EFFET": formatDateFR(a.dateEffet),
        "COLONNE SANS NOM (à préciser)": formatDateFR(a.dateComplementaire),
        CORPS: a.corps || "",
        STATUT: a.statutAdministratif || "",
        "DERNIÈRE DISTINCTION": a.derniereDistinction || "",
        "DATE D'OBTENTION": formatDateFR(a.dateObtention),
        TÉLÉPHONE: a.telephone || "",
        "ADRESSE MAIL": a.email || "",
        OBSERVATIONS: a.observations || "",
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Agents");
      XLSX.writeFile(workbook, `agents_drsp_${Date.now()}.xlsx`);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || err.message || "Erreur lors de l'export Excel.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaUserTie className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Gestion du personnel
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Consultez et gérez les informations du personnel
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={handleFileSelected}
              />

              <button
                title="Importer un fichier Excel"
                onClick={handleImportClick}
                disabled={importing}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                {importing ? <FaSpinner className="animate-spin w-3.5 h-3.5" /> : <FaUpload className="w-3.5 h-3.5" />}
              </button>

              <button
                title="Actualiser la liste"
                onClick={() => setRefreshKey((k) => k + 1)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <FaSyncAlt className="w-3.5 h-3.5" />
              </button>

              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setIsExportMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-2 px-3.5 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                  <FaDownload className="w-3.5 h-3.5" />
                  Exporter
                  <FaChevronDown className={`w-2.5 h-2.5 transition-transform ${isExportMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {isExportMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg z-30 overflow-hidden">
                    <button
                      onClick={handleExportExcel}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors text-left text-sm text-gray-700 dark:text-gray-300"
                    >
                      <FaFileExcel className="text-emerald-600 dark:text-emerald-400 w-3.5 h-3.5" />
                      Exporter en Excel
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors text-left text-sm text-gray-700 dark:text-gray-300 border-t border-gray-100 dark:border-gray-800">
                      <FaFilePdf className="text-red-600 dark:text-red-400 w-3.5 h-3.5" />
                      Exporter en PDF
                    </button>
                    <button
                      onClick={handlePrint}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors text-left text-sm text-gray-700 dark:text-gray-300 border-t border-gray-100 dark:border-gray-800"
                    >
                      <FaPrint className="text-blue-600 dark:text-blue-400 w-3.5 h-3.5" />
                      Imprimer
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => setOpenModal(true)}
                className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <FaPlus className="w-3.5 h-3.5" />
                Ajouter un agent
              </button>
            </div>
          </div>
        </div>

        {/* Résultat import */}
        {importResult && (
          <div
            className={`rounded-xl border p-4 text-sm flex items-start gap-3 ${
              importResult.errors?.length
                ? "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-400"
                : "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-400"
            }`}
          >
            <div className="flex items-start gap-3 flex-1 min-w-0">
              {importResult.errors?.length ? (
                <FaExclamationTriangle className="mt-0.5 shrink-0 w-3.5 h-3.5" />
              ) : (
                <FaCheckCircle className="mt-0.5 shrink-0 w-3.5 h-3.5" />
              )}
              <div className="min-w-0">
                <p className="font-semibold">{importResult.message}</p>
                {importResult.errors?.length > 0 && (
                  <ul className="mt-1 space-y-0.5 list-disc list-inside text-xs">
                    {importResult.errors.slice(0, 8).map((e, i) => (
                      <li key={i}>
                        Ligne {e.ligne}
                        {e.agent ? ` (${e.agent})` : ""} : {e.erreurs?.join(" ")}
                      </li>
                    ))}
                    {importResult.errors.length > 8 && (
                      <li>… et {importResult.errors.length - 8} autre(s) erreur(s).</li>
                    )}
                  </ul>
                )}
              </div>
            </div>
            <button
              onClick={() => setImportResult(null)}
              className="shrink-0 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white/50 dark:hover:bg-gray-800 transition-colors"
            >
              <FaTimes className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Filtres */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input
                className={`${inputBase} pl-9`}
                placeholder="Rechercher un agent par nom, prénom ou matricule..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setFilters((prev) => ({ ...prev, search: e.target.value }));
                }}
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-2 px-4 h-10 rounded-lg text-sm font-medium transition-colors ${
                showFilters || activeFilterCount > 0
                  ? "bg-emerald-600 text-white"
                  : "border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              <FaFilter className="w-3.5 h-3.5" />
              Filtres
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center text-[10px] font-bold rounded-full min-w-4.5 h-4.5 bg-white text-emerald-700">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {activeFilterCount > 0 && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
              >
                <FaUndo className="w-3.5 h-3.5" />
                Réinitialiser
              </button>
            )}
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <FilterField
                label="Service"
                value={filters.service}
                onChange={(v) => setFilters((prev) => ({ ...prev, service: v }))}
                placeholder="Filtrer par service..."
              />
              <FilterField
                label="Statut"
                value={filters.statut}
                onChange={(v) => setFilters((prev) => ({ ...prev, statut: v }))}
                placeholder="Filtrer par statut..."
              />
              <FilterField
                label="Région"
                value={filters.region}
                onChange={(v) => setFilters((prev) => ({ ...prev, region: v }))}
                placeholder="Filtrer par région..."
              />
              <div className="flex items-end">
                <button
                  onClick={resetFilters}
                  className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                  Effacer les filtres
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tableau */}
        <div
          className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden"
          ref={componentRef}
        >
          <Liste key={refreshKey} search={search} filters={filters} />
        </div>

        {/* Modal Ajouter */}
        {openModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-5xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
              <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                    <FaUserTie className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Nouvel agent
                  </h2>
                </div>
                <button
                  onClick={() => setOpenModal(false)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <FaTimes className="w-3 h-3" />
                </button>
              </div>
              <div className="overflow-y-auto p-6">
                <Ajouter
                  onClose={() => {
                    setOpenModal(false);
                    setRefreshKey((k) => k + 1);
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}