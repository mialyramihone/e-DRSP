import React, { useState, useEffect } from "react";
import { FaCalendarAlt } from "react-icons/fa";

function BarreRepartition({ label, valeur, total, couleur }) {
  const pourcentage = total > 0 ? Math.round((valeur / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-gray-700">{label}</span>
        <span className="text-gray-500">
          {valeur} j ({pourcentage}%)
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

const COULEURS = {
  "Congé annuel": "bg-green-600",
  "Congé de maladie": "bg-red-500",
  "Congé de maternité": "bg-pink-500",
  "Congé de paternité": "bg-blue-500",
  "Autorisation d'absence spéciale (hospitalisation)": "bg-orange-500",
  "Congé pour éducation": "bg-purple-500",
};

export default function Conges() {
  const [donnees, setDonnees] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConges();
  }, []);

  async function fetchConges() {
    setLoading(true);
    try {
      const res = await fetch("/api/rapports/conges");
      setDonnees(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const totalJours = donnees?.parType
    ? Object.values(donnees.parType).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaCalendarAlt className="text-green-700" />
          Congés
        </h1>
        <p className="text-sm text-gray-500">
          Répartition des jours de congé pris par type (art. 64-66)
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Chargement...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-2xl font-bold text-gray-800">
                {donnees?.totalDemandes ?? 0}
              </p>
              <p className="text-sm text-gray-500">Demandes cette année</p>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-2xl font-bold text-gray-800">
                {totalJours}
              </p>
              <p className="text-sm text-gray-500">Jours de congé cumulés</p>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-2xl font-bold text-gray-800">
                {donnees?.enAttente ?? 0}
              </p>
              <p className="text-sm text-gray-500">En attente de validation</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-gray-700">Par type de congé</h2>
            {Object.entries(donnees?.parType ?? {}).map(([type, jours]) => (
              <BarreRepartition
                key={type}
                label={type}
                valeur={jours}
                total={totalJours}
                couleur={COULEURS[type]}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}