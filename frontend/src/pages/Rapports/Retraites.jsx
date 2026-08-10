import React, { useState, useEffect } from "react";
import { FaHourglassHalf } from "react-icons/fa";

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

export default function Retraites() {
  const [donnees, setDonnees] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRetraites();
  }, []);

  async function fetchRetraites() {
    setLoading(true);
    try {
      const res = await fetch("/api/rapports/retraites");
      setDonnees(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const totalRegimes = donnees?.parRegime
    ? Object.values(donnees.parRegime).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaHourglassHalf className="text-green-700" />
          Retraites
        </h1>
        <p className="text-sm text-gray-500">
          Prévisions et répartition par régime (art. 75)
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Chargement...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-2xl font-bold text-gray-800">
                {donnees?.departsAnnee ?? 0}
              </p>
              <p className="text-sm text-gray-500">Départs prévus cette année</p>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-2xl font-bold text-gray-800">
                {donnees?.limiteAgeAtteinte ?? 0}
              </p>
              <p className="text-sm text-gray-500">
                Agents ayant atteint 60 ans (art. 75)
              </p>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-2xl font-bold text-gray-800">
                {donnees?.dossiersEnInstruction ?? 0}
              </p>
              <p className="text-sm text-gray-500">Dossiers en instruction</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-gray-700">Par régime invoqué</h2>
            <BarreRepartition
              label="Ancienneté (25 ans)"
              valeur={donnees?.parRegime?.anciennete ?? 0}
              total={totalRegimes}
              couleur="bg-green-600"
            />
            <BarreRepartition
              label="Proportionnelle (15 ans)"
              valeur={donnees?.parRegime?.proportionnelle ?? 0}
              total={totalRegimes}
              couleur="bg-blue-500"
            />
            <BarreRepartition
              label="45-55 ans (traitement compensateur)"
              valeur={donnees?.parRegime?.compensateur ?? 0}
              total={totalRegimes}
              couleur="bg-amber-500"
            />
            <BarreRepartition
              label="Mise à la retraite d'office (limite d'âge)"
              valeur={donnees?.parRegime?.office ?? 0}
              total={totalRegimes}
              couleur="bg-gray-500"
            />
          </div>
        </>
      )}
    </div>
  );
}