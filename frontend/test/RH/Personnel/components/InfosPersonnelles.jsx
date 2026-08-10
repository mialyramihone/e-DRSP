import { Champ, inputBase } from "./Champ";

export default function InfosPersonnelles() {
  return (
    <div className="space-y-6">

      {/* Photo */}
      <div>
        <Champ label="Photo">
          <input type="file" />
        </Champ>
      </div>

      {/* Identité */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <Champ label="Nom">
          <input className={inputBase} />
        </Champ>

        <Champ label="Prénom">
          <input className={inputBase} />
        </Champ>

        <Champ label="Sexe">
          <select className={inputBase}>
            <option>Masculin</option>
            <option>Féminin</option>
          </select>
        </Champ>

        <Champ label="Date de naissance">
          <input type="date" className={inputBase} />
        </Champ>

        <Champ label="Lieu de naissance">
          <input className={inputBase} />
        </Champ>

        <Champ label="Nationalité">
          <input className={inputBase} />
        </Champ>

      </div>

      {/* Identité officielle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <Champ label="CIN">
          <input className={inputBase} />
        </Champ>

        <Champ label="Date de délivrance CIN">
          <input type="date" className={inputBase} />
        </Champ>

        <Champ label="Lieu de délivrance CIN">
          <input className={inputBase} />
        </Champ>
        
        <Champ label="Numéro de duplicata">
            <input className={inputBase} />
        </Champ>

        <Champ label="Date de duplicata">
            <input type="date" className={inputBase} />
        </Champ>

        <Champ label="Lieu de duplicata">
            <input className={inputBase} />
        </Champ>

      </div>

      {/* Situation familiale */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <Champ label="Situation matrimoniale">
          <select className={inputBase}>
            <option>Célibataire</option>
            <option>Marié(e)</option>
            <option>Divorcé(e)</option>
            <option>Veuf(ve)</option>
          </select>
        </Champ>

      </div>

      {/* Adresse */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <Champ label="Adresse">
          <input className={inputBase} />
        </Champ>

        <Champ label="Fokontany">
          <input className={inputBase} />
        </Champ>

        <Champ label="Commune">
          <input className={inputBase} />
        </Champ>

        <Champ label="District">
          <input className={inputBase} />
        </Champ>

        <Champ label="Région">
          <input className={inputBase} />
        </Champ>

      </div>

      {/* Contact */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <Champ label="Téléphone">
          <input className={inputBase} />
        </Champ>

        <Champ label="Email">
          <input className={inputBase} />
        </Champ>

      </div>

      {/* Contact d'urgence */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <Champ label="Contact d'urgence">
          <input className={inputBase} />
        </Champ>

        <Champ label="Téléphone du contact">
          <input className={inputBase} />
        </Champ>

      </div>

    </div>
  );
}