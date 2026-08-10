import { Champ, inputBase } from "./Champ";

export default function InfosAdministratives({ statut }) {
  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <Champ label="Matricule">
          <input className={inputBase} />
        </Champ>

        <Champ label="Ministère">
          <input className={inputBase} />
        </Champ>

        <Champ label="Direction">
          <input className={inputBase} />
        </Champ>

        <Champ label="Service">
          <input className={inputBase} />
        </Champ>

        <Champ label="Poste occupé">
          <input className={inputBase} />
        </Champ>

        <Champ label="Date de prise de service">
          <input type="date" className={inputBase} />
        </Champ>

      </div>

      {/* Fonctionnaire */}
      {statut === "fonctionnaire" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <Champ label="Matricule fonction publique">
            <input className={inputBase} />
          </Champ>

          <Champ label="Position administrative">
            <select className={inputBase}>
              <option>Activité</option>
              <option>Détachement</option>
              <option>Disponibilité</option>
              <option>Hors cadre</option>
            </select>
          </Champ>

          <Champ label="Type de recrutement">
            <select className={inputBase}>
              <option>Concours</option>
              <option>Sur titre</option>
              <option>Mutation</option>
              <option>Intégration</option>
            </select>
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

          <Champ label="Organisme payeur">
            <input className={inputBase} />
          </Champ>

          <Champ label="Financement du poste">
            <input className={inputBase} />
          </Champ>

        </div>
      )}

    </div>
  );
}