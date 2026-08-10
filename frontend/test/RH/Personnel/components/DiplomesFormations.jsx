import { useState } from "react";
import { Champ, inputBase } from "./Champ";
import { FaExclamationTriangle, FaTrashAlt, FaTimes } from "react-icons/fa";

export default function DiplomesFormations() {
  const [diplomes, setDiplomes] = useState([
    {
      diplome: "",
      niveau: "",
      specialite: "",
      etablissement: "",
      pays: "",
      date: "",
      mention: "",
      numeroDiplome: ""
    }
  ]);

  const [confirmIndex, setConfirmIndex] = useState(null);

  const ajouterDiplome = () => {
    setDiplomes((prev) => [
      ...prev,
      {
        diplome: "",
        niveau: "",
        specialite: "",
        etablissement: "",
        pays: "",
        date: "",
        mention: "",
        numeroDiplome: ""
      }
    ]);
  };

  const supprimerDiplome = () => {
    setDiplomes((prev) => prev.filter((_, i) => i !== confirmIndex));
    setConfirmIndex(null);
  };

  const updateField = (index, field, value) => {
    setDiplomes((prev) => {
      const copie = [...prev];
      copie[index] = {
        ...copie[index],
        [field]: value
      };
      return copie;
    });
  };

  return (
    <div className="space-y-6">

      {diplomes.map((d, index) => (
        <div key={index} className="p-4 border rounded-xl space-y-4">

          <div className="flex justify-between items-center">
            <h4 className="font-semibold text-green-900">
              Diplôme {index + 1}
            </h4>

            {index > 0 && (
              <button
                type="button"
                onClick={() => setConfirmIndex(index)}
                className="text-red-600 text-sm hover:text-red-800"
              >
                Supprimer
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <Champ label="Diplôme">
              <input
                className={inputBase}
                value={d.diplome}
                onChange={(e) =>
                  updateField(index, "diplome", e.target.value)
                }
              />
            </Champ>

            <Champ label="Niveau">
              <input
                className={inputBase}
                value={d.niveau}
                onChange={(e) =>
                  updateField(index, "niveau", e.target.value)
                }
              />
            </Champ>

            <Champ label="Spécialité">
              <input
                className={inputBase}
                value={d.specialite}
                onChange={(e) =>
                  updateField(index, "specialite", e.target.value)
                }
              />
            </Champ>

            <Champ label="Établissement">
              <input
                className={inputBase}
                value={d.etablissement}
                onChange={(e) =>
                  updateField(index, "etablissement", e.target.value)
                }
              />
            </Champ>

            <Champ label="Pays">
              <input
                className={inputBase}
                value={d.pays}
                onChange={(e) =>
                  updateField(index, "pays", e.target.value)
                }
              />
            </Champ>

            <Champ label="Date d'obtention">
              <input
                type="date"
                className={inputBase}
                value={d.date}
                onChange={(e) =>
                  updateField(index, "date", e.target.value)
                }
              />
            </Champ>

            <Champ label="Mention">
              <input
                className={inputBase}
                value={d.mention}
                onChange={(e) =>
                  updateField(index, "mention", e.target.value)
                }
              />
            </Champ>

            <Champ label="Numéro du diplôme">
              <input
                className={inputBase}
                value={d.numeroDiplome}
                onChange={(e) =>
                  updateField(index, "numeroDiplome", e.target.value)
                }
              />
            </Champ>

          </div>

        </div>
      ))}

      <div className="mt-6 bg-white flex justify-center">
        <button
          type="button"
          onClick={ajouterDiplome}
          className="w-full md:w-1/2 py-2 text-sm text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 hover:text-gray-800 transition"
        >
          + Ajouter un diplôme
        </button>
      </div>

      {confirmIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]"
            onClick={() => setConfirmIndex(null)}
          />


          <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-[scaleIn_0.18s_ease-out]">


            <button
              onClick={() => setConfirmIndex(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
            >
              <FaTimes size={16} />
            </button>

            <div className="pt-8 pb-6 px-6 flex flex-col items-center text-center">


              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <FaExclamationTriangle className="text-red-600" size={26} />
              </div>

              <h3 className="text-lg font-semibold text-gray-800">
                Supprimer ce diplôme ?
              </h3>

              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                Le diplôme <span className="font-medium text-gray-700">
                  {diplomes[confirmIndex]?.diplome || `n°${confirmIndex + 1}`}
                </span> sera définitivement supprimé. Cette action est irréversible.
              </p>

              <div className="flex gap-3 w-full mt-6">
                <button
                  onClick={() => setConfirmIndex(null)}
                  className="flex-1 px-4 py-2.5 text-sm font-medium bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                >
                  Annuler
                </button>

                <button
                  onClick={supprimerDiplome}
                  className="flex-1 px-4 py-2.5 text-sm font-medium bg-red-600 text-white rounded-xl hover:bg-red-700 transition flex items-center justify-center gap-2"
                >
                  <FaTrashAlt size={13} />
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}