
import { useState, useEffect, useMemo } from "react";
import {
  FaDoorOpen,
  FaTimes,
  FaExclamationTriangle,
  FaInfoCircle,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const MOIS_MAX_INDEMNITE = 12;

const TYPES_DOSSIER = {
  limite_age: "Retraite pour limite d'âge",
  anticipee: "Retraite anticipée",
  office_sante: "Retraite pour raison de santé",
  releve_services: "Relevé de services",
};

export default function DepartRetraite() {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erreur, setErreur] = useState("");
  const [search, setSearch] = useState("");
  const [filtreRegime, setFiltreRegime] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

  const [selection, setSelection] = useState(null);

  const [decision, setDecision] = useState({
    dateEffet: "",
    referenceArrete: "",
    dernierSalaire: "",
    moisIndemnite: "",
  });

  useEffect(() => {
    fetchDossiersEnInstruction();
  }, []);

  // CHARGEMENT DES DOSSIERS EN INSTRUCTION
  async function fetchDossiersEnInstruction() {
    setLoading(true);
    setErreur("");

    try {
      const res = await api.get("/retraite/dossiers/instruction");
      const data = res.data.data ?? [];

      setDossiers(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(
        "Erreur de chargement des dossiers :",
        e.response?.data || e
      );

      setErreur(
        e.response?.data?.message ||
          "Impossible de charger les dossiers en instruction."
      );

      setDossiers([]);
    } finally {
      setLoading(false);
    }
  }

  // OUVRIR UN DOSSIER
  function ouvrirDossier(d) {
    setSelection(d);
    setErreur("");

    setDecision({
      dateEffet: "",
      referenceArrete: "",
      dernierSalaire: "",
      moisIndemnite: "",
    });
  }

  // CALCUL DE L'INDEMNITE ESTIMEE
  const moisDepasse =
    decision.moisIndemnite !== "" &&
    Number(decision.moisIndemnite) > MOIS_MAX_INDEMNITE;

  const indemniteEstimee =
    decision.dernierSalaire !== "" &&
    decision.moisIndemnite !== ""
      ? Number(decision.dernierSalaire) *
        Number(decision.moisIndemnite)
      : null;

  // ADMISSION À LA RETRAITE
  async function handleAdmettre() {
    if (!selection) return;

    setErreur("");

    if (
      !decision.dateEffet ||
      !decision.referenceArrete.trim() ||
      decision.dernierSalaire === "" ||
      decision.moisIndemnite === ""
    ) {
      setErreur("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (Number(decision.dernierSalaire) < 0) {
      setErreur("Le dernier salaire ne peut pas être négatif.");
      return;
    }

    if (
      !Number.isInteger(Number(decision.moisIndemnite)) ||
      Number(decision.moisIndemnite) < 0 ||
      moisDepasse
    ) {
      setErreur(
        `Le nombre de mois doit être compris entre 0 et ${MOIS_MAX_INDEMNITE}.`
      );
      return;
    }

    const confirmation = window.confirm(
      `Confirmer l'admission à la retraite de ${selection.agent?.nom || ""} ${selection.agent?.prenom || ""} ?`
    );

    if (!confirmation) return;

    setSaving(true);

    try {
      const payload = {
        dateEffet: decision.dateEffet,
        referenceArrete: decision.referenceArrete.trim(),
        dernierSalaire: Number(decision.dernierSalaire),
        moisIndemnite: Number(decision.moisIndemnite),
      };

      const res = await api.patch(
        `/retraite/dossiers/${selection.id}/admettre`,
        payload
      );

      alert(
        res.data.message ||
          "Admission à la retraite enregistrée avec succès."
      );

      setSelection(null);

      setDecision({
        dateEffet: "",
        referenceArrete: "",
        dernierSalaire: "",
        moisIndemnite: "",
      });

      await fetchDossiersEnInstruction();
    } catch (e) {
      console.error(
        "Erreur lors de l'admission :",
        e.response?.data || e
      );

      const validationErrors = e.response?.data?.errors;

      if (validationErrors) {
        const messages = Object.values(validationErrors)
          .flat()
          .join("\n");

        setErreur(messages);
      } else {
        setErreur(
          e.response?.data?.message ||
            "Une erreur est survenue lors de l'enregistrement de l'admission."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  // TYPES DISPONIBLES
  const regimesDisponibles = useMemo(
    () =>
      [
        ...new Set(
          dossiers.map((d) => d.typeDossier).filter(Boolean)
        ),
      ].sort(),
    [dossiers]
  );

  // RECHERCHE ET FILTRES
  const filtres = useMemo(() => {
    return dossiers.filter((d) => {
      const term = search.toLowerCase();

      const nomAgent = [
        d.agent?.nom ?? "",
        d.agent?.prenom ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchSearch = nomAgent.includes(term);

      const matchRegime =
        !filtreRegime || d.typeDossier === filtreRegime;

      return matchSearch && matchRegime;
    });
  }, [dossiers, search, filtreRegime]);

  const totalPages = Math.ceil(filtres.length / perPage);

  const paginated = filtres.slice(
    (page - 1) * perPage,
    page * perPage
  );

  useEffect(() => {
    setPage(1);
  }, [search, filtreRegime]);

  const resetFilters = () => {
    setSearch("");
    setFiltreRegime("");
  };

  // EXPORT EXCEL
  const exportExcel = () => {
    const rows = filtres.map((d) => ({
      "Nom et prénom": `${d.agent?.nom || ""} ${d.agent?.prenom || ""}`,
      "Type de dossier":
        TYPES_DOSSIER[d.typeDossier] || d.typeDossier || "",
      "Date demande": d.dateDemande || "",
      "Ancienneté": d.anneesServiceEffectif ?? "",
      "Nombre de pièces": (d.pieces || []).length,
      "Statut": d.statut || "",
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Admission retraite");

    XLSX.writeFile(
      wb,
      `admissions_retraite_${Date.now()}.xlsx`
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaDoorOpen className="w-5 h-5 text-white" />
              </div>

              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Admission à la retraite
                </h1>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Gestion des dossiers de retraite en instruction
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={fetchDossiersEnInstruction}
                disabled={loading || saving}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                title="Actualiser"
              >
                <FaSyncAlt
                  className={`w-3.5 h-3.5 ${
                    loading ? "animate-spin" : ""
                  }`}
                />
              </button>

              <button
                onClick={exportExcel}
                disabled={loading || filtres.length === 0}
                className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50"
              >
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
            </div>
          </div>
        </div>

        {/* MESSAGE D'ERREUR */}
        {erreur && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-4">
            <FaExclamationTriangle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-400 whitespace-pre-line">
              {erreur}
            </p>
            <button
              onClick={() => setErreur("")}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              <FaTimes />
            </button>
          </div>
        )}

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">

            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />

              <input
                className={`${inputBase} pl-9`}
                placeholder="Rechercher un agent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className={`${inputBase} lg:w-64 appearance-none`}
              value={filtreRegime}
              onChange={(e) => setFiltreRegime(e.target.value)}
            >
              <option value="">Tous les types de dossier</option>

              {regimesDisponibles.map((type) => (
                <option key={type} value={type}>
                  {TYPES_DOSSIER[type] || type}
                </option>
              ))}
            </select>

            {(search || filtreRegime) && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
              >
                <FaUndo className="w-3.5 h-3.5" />
                Réinitialiser
              </button>
            )}
          </div>
        </div>

        {/* CONTENU */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LISTE DES DOSSIERS */}
          <div className="lg:col-span-1 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">

            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 text-xs font-medium flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400">
                Dossiers en instruction
              </span>

              {!loading && (
                <span className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] px-2 py-0.5 rounded-full font-semibold">
                  {filtres.length}
                </span>
              )}
            </div>

            <div className="max-h-125 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">

              {loading ? (
                <div className="p-4 space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3 rounded-lg"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-3/4 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                        <div className="h-2.5 w-1/2 rounded-md bg-gray-100 dark:bg-gray-800 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filtres.length === 0 ? (
                <div className="p-6 text-center">
                  <FaDoorOpen className="w-8 h-8 mx-auto mb-3 text-gray-300 dark:text-gray-700" />

                  <p className="text-sm text-gray-400 dark:text-gray-500">
                    Aucun dossier en instruction
                  </p>
                </div>
              ) : (
                paginated.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => ouvrirDossier(d)}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors ${
                      selection?.id === d.id
                        ? "bg-emerald-50 dark:bg-emerald-500/10 border-l-2 border-emerald-600"
                        : ""
                    }`}
                  >
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {d.agent?.nom} {d.agent?.prenom}
                    </p>

                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {TYPES_DOSSIER[d.typeDossier] || d.typeDossier}
                    </p>

                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      Demande : {d.dateDemande || "Non renseignée"}
                    </p>

                    <span className="inline-flex mt-2 text-[10px] px-2 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 font-semibold">
                      {d.statut}
                    </span>
                  </button>
                ))
              )}
            </div>

            {!loading && totalPages > 1 && (
              <div className="bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 px-3 py-2 flex justify-between items-center text-xs">

                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-2 py-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md text-gray-600 dark:text-gray-400 disabled:opacity-40"
                >
                  ←
                </button>

                <span className="text-gray-500 dark:text-gray-400">
                  {page} / {totalPages}
                </span>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-2 py-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md text-gray-600 dark:text-gray-400 disabled:opacity-40"
                >
                  →
                </button>
              </div>
            )}
          </div>

          {/* DETAIL DU DOSSIER */}
          <div className="lg:col-span-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-6">

            {!selection ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">

                <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                  <FaDoorOpen className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                </div>

                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Sélectionnez un dossier à consulter
                </p>
              </div>
            ) : (
              <div className="space-y-5">

                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                      {selection.agent?.nom} {selection.agent?.prenom}
                    </h2>

                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {TYPES_DOSSIER[selection.typeDossier] ||
                        selection.typeDossier}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setSelection(null);
                      setErreur("");
                    }}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <FaTimes className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Date de demande
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                      {selection.dateDemande || "—"}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Ancienneté
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                      {selection.anneesServiceEffectif != null
                        ? `${selection.anneesServiceEffectif} ans`
                        : "—"}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Situation
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                      {selection.situation || "—"}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Statut
                    </p>
                    <p className="text-sm font-medium text-amber-600 mt-1">
                      {selection.statut}
                    </p>
                  </div>
                </div>

                {/* PIECES JUSTIFICATIVES */}
                <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">
                    Pièces justificatives déclarées
                  </h3>

                  {selection.pieces?.length > 0 ? (
                    <div className="space-y-2">
                      {selection.pieces.map((piece, index) => (
                        <div
                          key={`${piece}-${index}`}
                          className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300"
                        >
                          <span className="text-emerald-600">✓</span>
                          {piece.replaceAll("_", " ")}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">
                      Aucune pièce déclarée.
                    </p>
                  )}

                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-3">
                    Les pièces affichées sont celles déclarées lors de la création du dossier. Leur présence ne signifie pas qu'elles ont été vérifiées.
                  </p>
                </div>

                {/* DECISION D'ADMISSION */}
                <div className="border-t border-gray-200 dark:border-gray-800 pt-5 space-y-4">

                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Informations d'admission
                  </h3>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Date d'effet du départ *
                      </label>

                      <input
                        type="date"
                        className={inputBase}
                        value={decision.dateEffet}
                        onChange={(e) =>
                          setDecision((d) => ({
                            ...d,
                            dateEffet: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Référence de l'arrêté *
                      </label>

                      <input
                        className={inputBase}
                        value={decision.referenceArrete}
                        onChange={(e) =>
                          setDecision((d) => ({
                            ...d,
                            referenceArrete: e.target.value,
                          }))
                        }
                        placeholder="Ex : Arrêté n°..."
                      />
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-lg p-4 space-y-3">

                    <p className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                      <FaInfoCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Indemnité d'installation de retraite
                    </p>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          Dernier salaire mensuel *
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className={inputBase}
                          value={decision.dernierSalaire}
                          onChange={(e) =>
                            setDecision((d) => ({
                              ...d,
                              dernierSalaire: e.target.value,
                            }))
                          }
                          placeholder="Montant en Ar"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          Nombre de mois (max {MOIS_MAX_INDEMNITE}) *
                        </label>

                        <input
                          type="number"
                          min="0"
                          max={MOIS_MAX_INDEMNITE}
                          step="1"
                          className={inputBase}
                          value={decision.moisIndemnite}
                          onChange={(e) =>
                            setDecision((d) => ({
                              ...d,
                              moisIndemnite: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    {moisDepasse && (
                      <p className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                        <FaExclamationTriangle className="w-3 h-3" />
                        Le plafond de {MOIS_MAX_INDEMNITE} mois est dépassé.
                      </p>
                    )}

                    {indemniteEstimee !== null && !moisDepasse && (
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        Indemnité estimée :{" "}
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {indemniteEstimee.toLocaleString("fr-FR")} Ar
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleAdmettre}
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {saving ? (
                        <>
                          <FaSyncAlt className="animate-spin" />
                          Enregistrement...
                        </>
                      ) : (
                        <>
                          <FaDoorOpen />
                          Admettre à la retraite
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
