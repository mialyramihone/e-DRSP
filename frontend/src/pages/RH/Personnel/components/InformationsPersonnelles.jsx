import { useState } from "react";

function Field({ label, error, className = "", children }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className="text-sm font-medium text-gray-600">{label}</label>
      {children}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}

const SITUATIONS_MATRIMONIALES = [
  "Celibataire",
  "Marie(e)",
  "Divorce(e)",
  "Veuf / Veuve",
];

export default function InfosPersonnelles({ value, onChange }) {
  const {
    nom, prenom, genre, dateNaissance, lieuNaissance, nationalite, situationMatrimoniale,
    adresse, telephone, email,
    cinNumero, cinDate, cinLieu,
    aDuplicata, duplicataNumero, duplicataDate, duplicataLieu,
  } = value;

  const [touched, setTouched] = useState({});
  const markTouched = (field) => setTouched((t) => ({ ...t, [field]: true }));

  const errors = {
    nom: nom.trim() === "" ? "Le nom est requis" : null,
    prenom: prenom.trim() === "" ? "Le prenom est requis" : null,
    dateNaissance: dateNaissance && new Date(dateNaissance) > new Date() ? "La date ne peut pas etre dans le futur" : null,
    email: email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Adresse email invalide" : null,
    telephone:
  telephone &&
  !/^0(32|33|34|38|39)\d{7}$/.test(
      telephone.replace(/\s/g, "")
  )
    ? "Format attendu : 03X XX XXX XX"
    : null,
    cinNumero: cinNumero && !/^\d{12}$/.test(cinNumero.replace(/\s/g, "")) ? "Le CIN doit contenir 12 chiffres" : null,
    cinDate: cinDate && new Date(cinDate) > new Date() ? "La date ne peut pas etre dans le futur" : null,
    duplicataNumero: aDuplicata && duplicataNumero && !/^\d{12}$/.test(duplicataNumero.replace(/\s/g, "")) ? "Le numero doit contenir 12 chiffres" : null,
    duplicataDate: aDuplicata && duplicataDate && new Date(duplicataDate) > new Date() ? "La date ne peut pas etre dans le futur" : null,
  };
  const showError = (field) => (touched[field] ? errors[field] : null);

  const formatNumero12 = (raw) => raw.replace(/\D/g, "").slice(0, 12).replace(/(\d{3})(?=\d)/g, "$1 ");
  const formatTelephone = (raw) =>
    raw
        .replace(/\D/g, "")
        .slice(0,10)
        .replace(/^(\d{3})(\d)/, "$1 $2")
        .replace(/^(\d{3} \d{2})(\d)/, "$1 $2")
        .replace(/^(\d{3} \d{2} \d{3})(\d)/, "$1 $2");

  return (
    <section className="bg-white rounded-xl shadow p-6 space-y-6">
      <h2 className="text-lg font-bold text-green-900">
        Informations personnelles
      </h2>

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Identite
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Nom" error={showError("nom")}>
            <input value={nom} onChange={(e) => onChange("nom", e.target.value.toUpperCase())} onBlur={() => markTouched("nom")} placeholder="Nom" className="border p-3 rounded-lg w-full" />
          </Field>

          <Field label="Prenom" error={showError("prenom")}>
            <input
              value={prenom}
              onChange={(e) => onChange("prenom", e.target.value)}
              onBlur={() => markTouched("prenom")}
              placeholder="Prenom"
              className="border p-3 rounded-lg w-full"
            />
          </Field>

          <Field label="Genre">
            <select
              value={genre}
              onChange={(e) => onChange("genre", e.target.value)}
              className="border p-3 rounded-lg w-full bg-white"
            >
              <option value="">Selectionner...</option>
              <option value="M">Masculin</option>
              <option value="F">Feminin</option>
            </select>
          </Field>

          <Field label="Date de naissance" error={showError("dateNaissance")}>
            <input
              type="date"
              value={dateNaissance}
              onChange={(e) => onChange("dateNaissance", e.target.value)}
              onBlur={() => markTouched("dateNaissance")}
              className="border p-3 rounded-lg w-full"
            />
          </Field>

          <Field label="Lieu de naissance">
            <input
              value={lieuNaissance}
              onChange={(e) => onChange("lieuNaissance", e.target.value)}
              placeholder="Lieu de naissance"
              className="border p-3 rounded-lg w-full"
            />
          </Field>

          <Field label="Nationalite">
            <input
              value={nationalite}
              onChange={(e) => onChange("nationalite", e.target.value)}
              placeholder="Nationalite"
              className="border p-3 rounded-lg w-full"
            />
          </Field>

          <Field label="Situation matrimoniale">
            <select
              value={situationMatrimoniale}
              onChange={(e) => onChange("situationMatrimoniale", e.target.value)}
              className="border p-3 rounded-lg w-full bg-white"
            >
              <option value="">Selectionner...</option>
              {SITUATIONS_MATRIMONIALES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Coordonnees
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Adresse" className="col-span-2">
            <input
              value={adresse}
              onChange={(e) => onChange("adresse", e.target.value)}
              placeholder="Adresse"
              className="border p-3 rounded-lg w-full"
            />
          </Field>

          <Field label="Telephone" error={showError("telephone")}>
            <input
              type="tel"
              value={telephone}
              onChange={(e) => onChange("telephone", formatTelephone(e.target.value))}
              onBlur={() => markTouched("telephone")}
              placeholder="03X XX XXX XX"
              inputMode="numeric"
              maxLength={13} 
              
              className="border p-3 rounded-lg w-full"
            />
          </Field>

          <Field label="Adresse mail" error={showError("email")}>
            <input
              type="email"
              value={email}
              onChange={(e) => onChange("email", e.target.value)}
              onBlur={() => markTouched("email")}
              placeholder="nom@exemple.com"
              className="border p-3 rounded-lg w-full"
            />
          </Field>
        </div>
      </div>


      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Carte d'identite nationale (CIN)
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <Field label="Numero CIN" error={showError("cinNumero")}>
            <input
              value={cinNumero}
              onChange={(e) => onChange("cinNumero", formatNumero12(e.target.value))}
              onBlur={() => markTouched("cinNumero")}
              placeholder="101 234 567 890"
              inputMode="numeric"
              maxLength={15} 
              className="border p-3 rounded-lg w-full"
            />
          </Field>

          <Field label="Date de delivrance" error={showError("cinDate")}>
            <input
              type="date"
              value={cinDate}
              onChange={(e) => onChange("cinDate", e.target.value)}
              onBlur={() => markTouched("cinDate")}
              className="border p-3 rounded-lg w-full"
            />
          </Field>

          <Field label="Lieu de delivrance">
            <input
              value={cinLieu}
              onChange={(e) => onChange("cinLieu", e.target.value)}
              placeholder="Lieu de delivrance"
              className="border p-3 rounded-lg w-full"
            />
          </Field>
        </div>


        <label className="flex items-center gap-2 mt-4 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={aDuplicata}
            onChange={(e) => onChange("aDuplicata", e.target.checked)}
            className="w-4 h-4"
          />
          Ce CIN a fait l'objet d'un duplicata
        </label>

        {aDuplicata && (
          <div className="grid grid-cols-3 gap-4 mt-4 pl-4 border-l-2 border-green-100">
            <Field label="Numero duplicata" error={showError("duplicataNumero")}>
              <input
                value={duplicataNumero}
                onChange={(e) => onChange("duplicataNumero", formatNumero12(e.target.value))}
                onBlur={() => markTouched("duplicataNumero")}
                placeholder="101 234 567 890"
                inputMode="numeric"
                maxLength={15}
                className="border p-3 rounded-lg w-full"
              />
            </Field>

            <Field label="Date de delivrance" error={showError("duplicataDate")}>
              <input
                type="date"
                value={duplicataDate}
                onChange={(e) => onChange("duplicataDate", e.target.value)}
                onBlur={() => markTouched("duplicataDate")}
                className="border p-3 rounded-lg w-full"
              />
            </Field>

            <Field label="Lieu de delivrance">
              <input
                value={duplicataLieu}
                onChange={(e) => onChange("duplicataLieu", e.target.value)}
                placeholder="Lieu de delivrance"
                className="border p-3 rounded-lg w-full"
              />
            </Field>
          </div>
        )}
      </div>
    </section>
  );
}