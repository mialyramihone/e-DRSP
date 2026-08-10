import React, { useState, useEffect } from "react";
import { FaGavel } from "react-icons/fa";

function BarreRepartition({ label, valeur, total, couleur }) {
  const pourcentage = total > 0 ? Math.round((valeur / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-gray-700">{label}</span>
        <span className="text-gray-500">
          {valeur} ({pourcentage}%)
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${couleur ?? "bg-green-600"}`}
          style={{ width: `${pourcentage}%` }}
        />
      </div>
    </div>
  );
}

export default function Discipline() {
  const [donnees, setDonnees] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDiscipline();
  }, []);

  async function fetchDiscipline() {
    setLoading(true);
    try {
      const res = await fetch("/api/rapports/discipline");
      setDonnees(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const totalSanctions = donnees?.parDegre
    ? Object.values(donnees.parDegre).reduce((a, b) => a + b, 0)
    : 0;
  const totalConseil = donnees?.parStatutConseil
    ? Object.values(donnees.parStatutConseil).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaGavel className="text-green-700" />
          Discipline
        </h1>
        <p className="text-sm text-gray-500">
          Sanctions (art. 52) et dossiers au Conseil de Discipline (art. 39,
          53)
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Chargement...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-gray-700">Sanctions par degré</h2>
            <BarreRepartition
              label="1er degré (avertissement, blâme)"
              valeur={donnees?.parDegre?.["1er"] ?? 0}
              total={totalSanctions}
              couleur="bg-amber-500"
            />
            <BarreRepartition
              label="2e degré"
              valeur={donnees?.parDegre?.["2e"] ?? 0}
              total={totalSanctions}
              couleur="bg-red-500"
            />
            <BarreRepartition
              label="Agents stagiaires (prolongation/licenciement)"
              valeur={donnees?.parDegre?.stagiaire ?? 0}
              total={totalSanctions}
              couleur="bg-gray-500"
            />
          </div>

          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-gray-700">
              Dossiers au Conseil de Discipline
            </h2>
            <BarreRepartition
              label="Saisi"
              valeur={donnees?.parStatutConseil?.saisi ?? 0}
              total={totalConseil}
              couleur="bg-blue-500"
            />
            <BarreRepartition
              label="Instruction en cours"
              valeur={donnees?.parStatutConseil?.instruction ?? 0}
              total={totalConseil}
              couleur="bg-amber-500"
            />
            <BarreRepartition
              label="Avis rendu"
              valeur={donnees?.parStatutConseil?.avisRendu ?? 0}
              total={totalConseil}
              couleur="bg-green-600"
            />
          </div>

          <div className="bg-white rounded-xl shadow p-5 lg:col-span-2">
            <p className="text-2xl font-bold text-gray-800">
              {donnees?.suspensionsEnCours ?? 0}
            </p>
            <p className="text-sm text-gray-500">
              Suspensions provisoires en cours (art. 54-55) — délai de 6 mois
              à surveiller
            </p>
          </div>
        </div>
      )}
    </div>
  );
}