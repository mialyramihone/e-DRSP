import { useState, useRef, useEffect } from "react";


const STATUTS = [
  "AGENT COMMUNAL",
  "AGENT CONTRACTUEL",
  "AGENT EFA",
  "AGENT ELD",
  "ANE",
  "BENEVOLAT",
  "BENEVOLE",
  "CONTRACTUEL",
  "CONTRACTUEL EFA",
  "ECD",
  "EFA",
  "ELD",
  "EMO",
  "FONCTIONNAIRE",
  "PROJET CYCLE DE SUBVENTION 7",
  "PROJET CYCLE DE SUBVENTION 7 FINANCE PAR LE FONDS MODIAL",
  "PROJET CYCLE DE SUBVENTION 7 FINANCÉ PAR LE FONDS MODIAL",
  "STAGIAIRE",
];

const CORPS = [
  "ADJOIT ADMINISTRATION",
  "ADMINISTRATEUR CIVIL",
  "AGENT ECD",
  "AGENT EFA",
  "AGENT ELD",
  "ATTACCHEADMINISTRATION",
  "ATTACHE D'ADMINISTRATION",
  "ATTACHÉ DE PLANIFICATION",
  "AUXILIAIRE 2CHELLE II",
  "CADRE DE SANTE",
  "CHAUFFEUR",
  "CHIRURGIEN",
  "CHIRURGIEN DENTISTE",
  "CHIRURGIENS DENTISTE",
  "CONCEPTEUR",
  "CONCEPTEUR (INF)",
  "CONCEPTEUR (SF)",
  "ELD",
  "EMPLOYE DE SERVICE",
  "EMPLOYEE DE SERVICE",
  "EMPLOYES DE SERVICE",
  "ENCADREUR",
  "GENERALISTE",
  "GESTIONNAIRE",
  "INF ENCADREUR",
  "INFIRMIERE",
  "MAITRE DE CONFERENCE",
  "MASSO-KINESITHERAPEUTE",
  "MEDECIN",
  "MEDECIN D.E",
  "MEDECIN DE",
  "MEDECIN GENERAL",
  "MEDICAL",
  "OPERATEUR",
  "PARAMEDICAL",
  "PERSONNEL D'APPUI",
  "PHARMACIEN",
  "PLANIFICATEUR",
  "PNEUMOLOGUE",
  "PROFESSEUR",
  "PROFESSEUR D'ENSEIGNEMENT SUPERIEUR",
  "PROFESSEUR D'ENSEIGNEMENT SUPERIEUR STAGIAIRE",
  "PROFESSEUR D'ENSEIGNEMENT SUPERIEUR TITULAIRE",
  "REAL (SF)",
  "REAL ADJ",
  "REAL ADJ ANESTH DE",
  "REAL ADJ INF",
  "REAL ADJ INF DE",
  "REAL ADJ INF.ANESTH",
  "REAL ADJ INF; MANIPULATEUR",
  "REAL ADJ KINESITH DE",
  "REAL ADJ MANIPULATEUR RADIO DE",
  "REAL ADJ SAGE FEMME",
  "REAL ADJ SF",
  "REAL ADJ SF DE",
  "REAL ADJ SG",
  "REAL ADJ TECH LABO",
  "REAL ADJ TECH LABO DE",
  "REAL ADJOINT",
  "REAL ADJV INF DE",
  "REALISAT",
  "REALISATEUR",
  "REALISATEUR ADJOINT",
  "REALISATEURS ADJOINTS",
  "REALISATION ADJ",
  "RÉALISATEUR ADJOINT",
  "SAGE FEMME",
  "SAGE-FEMME",
  "SERVANTE",
  "SOUS OPERATEUR",
  "SOUS-OPETRATEUR",
  "TECHNICIEN LABORATOIRE",
  "TECHNICIEN SUPERIEUR",
  "TECHNICIEN SUPERIEUR EN GENIE CIVIL",
  "TECHNICIENNE LABORATOIRE",
];

function SearchableInput({ value, onChange, options, placeholder, disabled = false }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = value
    ? options.filter((o) => o.toLowerCase().includes(value.toLowerCase()))
    : options;

  return (
    <div className="relative" ref={wrapperRef}>
      <input
        value={value}
        disabled={disabled}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        placeholder={placeholder}
        className="border p-3 rounded-lg w-full disabled:bg-gray-100"
      />

      {open && !disabled && filtered.length > 0 && (
        <div className="absolute z-20 bg-white border rounded-lg w-full shadow max-h-56 overflow-y-auto">
          {filtered.map((opt) => (
            <div
              key={opt}
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className="p-2 hover:bg-gray-100 cursor-pointer"
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, className = "", children }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className="text-sm font-medium text-gray-600">{label}</label>
      {children}
    </div>
  );
}


export default function InfosAdministratives({ value, onChange }) {
  const { matricule, statut, corps, dateEntreeAdmin } = value;

  return (
    <section className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-bold text-green-900 mb-5">Informations administratives</h2>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Matricule (IM)">
          <input
            value={matricule}
            onChange={(e) => onChange("matricule", e.target.value.replace(/\D/g, ""))}
            placeholder="Ex: 353047"
            inputMode="numeric"
            className="border p-3 rounded-lg w-full"
          />
        </Field>

        <Field label="Statut administratif">
          <SearchableInput value={statut} onChange={(val) => onChange("statut", val)} options={STATUTS} placeholder="Rechercher ou ecrire un statut..." />
        </Field>

        <Field label="Corps">
          <SearchableInput value={corps} onChange={(val) => onChange("corps", val)} options={CORPS} placeholder="Rechercher ou ecrire un corps..." />
        </Field>

        <Field label="Date d'entree dans l'administration">
          <input type="date" value={dateEntreeAdmin} onChange={(e) => onChange("dateEntreeAdmin", e.target.value)} className="border p-3 rounded-lg w-full" />
        </Field>
      </div>
    </section>
  );
}