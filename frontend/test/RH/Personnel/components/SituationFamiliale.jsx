import { Champ, inputBase } from "./Champ";

export default function SituationFamiliale() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

      <Champ label="Nom du conjoint">
        <input className={inputBase} />
      </Champ>

      <Champ label="Profession du conjoint">
        <input className={inputBase} />
      </Champ>

      <Champ label="Téléphone">
        <input className={inputBase} />
      </Champ>

      <Champ label="Nombre d'enfants">
        <input type="number" className={inputBase} />
      </Champ>

      <Champ label="Personne à prévenir">
        <input className={inputBase} />
      </Champ>

      <Champ label="Lien de parenté">
        <input className={inputBase} />
      </Champ>

    </div>
  );
}