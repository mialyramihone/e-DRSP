import React, { useState, useEffect } from "react";
import { FaUsers } from "react-icons/fa";

// Réf. art. 3 : cadres A, B, C, D. Réf. art. 61 : positions réglementaires.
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

export default function Effectifs() {
  const [donnees, setDonnees] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEffectifs();
  }, []);

  async function fetchEffectifs() {
    setLoading(true);
    try {
      const res = await fetch("/api/rapports/effectifs");
      setDonnees(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const totalCadres = donnees?.parCadre
    ? Object.values(donnees.parCadre).reduce((a, b) => a + b, 0)
    : 0;
  const totalPositions = donnees?.parPosition
    ? Object.values(donnees.parPosition).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaUsers className="text-green-700" />
          Effectifs
        </h1>
        <p className="text-sm text-gray-500">
          Répartition par cadre (art. 3), position réglementaire (art. 61) et
          département
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Chargement...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-gray-700">Par cadre</h2>
            {["A", "B", "C", "D"].map((cadre) => (
              <BarreRepartition
                key={cadre}
                label={`Cadre ${cadre}`}
                valeur={donnees?.parCadre?.[cadre] ?? 0}
                total={totalCadres}
              />
            ))}
          </div>

          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-gray-700">
              Par position réglementaire
            </h2>
            <BarreRepartition
              label="En activité"
              valeur={donnees?.parPosition?.activite ?? 0}
              total={totalPositions}
              couleur="bg-green-600"
            />
            <BarreRepartition
              label="Détachement"
              valeur={donnees?.parPosition?.detachement ?? 0}
              total={totalPositions}
              couleur="bg-blue-500"
            />
            <BarreRepartition
              label="Disponibilité"
              valeur={donnees?.parPosition?.disponibilite ?? 0}
              total={totalPositions}
              couleur="bg-amber-500"
            />
            <BarreRepartition
              label="Hors cadre"
              valeur={donnees?.parPosition?.horsCadre ?? 0}
              total={totalPositions}
              couleur="bg-purple-500"
            />
            <BarreRepartition
              label="Sous le drapeau"
              valeur={donnees?.parPosition?.sousLeDrapeau ?? 0}
              total={totalPositions}
              couleur="bg-gray-500"
            />
          </div>

          <div className="bg-white rounded-xl shadow overflow-x-auto lg:col-span-2">
            <table className="w-full text-sm">
              <thead className="bg-green-50 text-green-800">
                <tr>
                  <th className="text-left px-4 py-3">Département / Service</th>
                  <th className="text-left px-4 py-3">Effectif</th>
                </tr>
              </thead>
              <tbody>
                {donnees?.parDepartement?.length ? (
                  donnees.parDepartement.map((d) => (
                    <tr key={d.nom} className="border-t border-gray-100">
                      <td className="px-4 py-3">{d.nom}</td>
                      <td className="px-4 py-3">{d.effectif}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="px-4 py-6 text-center text-gray-400">
                      Aucune donnée disponible
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}