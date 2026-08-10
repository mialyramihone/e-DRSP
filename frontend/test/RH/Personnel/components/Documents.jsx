import { Champ } from "./Champ";

export default function Documents() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

      <Champ label="Photo">
        <input type="file" />
      </Champ>

      <Champ label="CIN">
        <input type="file" />
      </Champ>

      <Champ label="Acte de naissance">
        <input type="file" />
      </Champ>

      <Champ label="Certificat de nationalité">
        <input type="file" />
      </Champ>

      <Champ label="Casier judiciaire">
        <input type="file" />
      </Champ>

      <Champ label="Certificat médical">
        <input type="file" />
      </Champ>

      <Champ label="Diplômes">
        <input type="file" />
      </Champ>

      <Champ label="CV">
        <input type="file" />
      </Champ>

    </div>
  );
}