import { Champ, inputBase } from "./Champ";

export default function InfosProfessionnelles({ statut }) {
  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <Champ label="Profession">
          <input className={inputBase} />
        </Champ>

        <Champ label="Spécialité">
          <input className={inputBase} />
        </Champ>

        <Champ label="Emploi">
          <input className={inputBase} />
        </Champ>

        <Champ label="Ancienneté">
          <input className={inputBase} />
        </Champ>

      </div>

      {/* Fonctionnaire */}
      {statut === "fonctionnaire" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <Champ label="Corps">
            <input className={inputBase} />
          </Champ>

          <Champ label="Grade">
            <input className={inputBase} />
          </Champ>

          <Champ label="Échelon">
            <input className={inputBase} />
          </Champ>

          <Champ label="Indice">
            <input className={inputBase} />
          </Champ>

        </div>
      )}

      {/* Non-fonctionnaire */}
      {statut === "non_fonctionnaire" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <Champ label="Type de contrat">
            <select className={inputBase}>
              <option>CDD</option>
              <option>CDI</option>
              <option>Prestataire</option>
            </select>
          </Champ>

          <Champ label="Date début contrat">
            <input type="date" className={inputBase} />
          </Champ>

          <Champ label="Date fin contrat">
            <input type="date" className={inputBase} />
          </Champ>

        </div>
      )}

    </div>
  );
}