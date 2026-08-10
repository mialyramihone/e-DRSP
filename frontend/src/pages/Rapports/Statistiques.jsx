import React, { useState, useEffect } from "react";
import {
  FaChartPie,
  FaUsers,
  FaUserClock,
  FaGavel,
  FaCalendarAlt,
  FaHourglassHalf,
} from "react-icons/fa";

function StatCard({ icon, label, value, sousTexte, couleur }) {
  return (
    <div className="bg-white rounded-xl shadow p-5 flex items-start gap-4">
      <div className={`text-2xl ${couleur ?? "text-green-700"}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value ?? "—"}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {sousTexte && <p className="text-xs text-gray-400 mt-1">{sousTexte}</p>}
      </div>
    </div>
  );
}

export default function Statistiques() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const res = await fetch("/api/rapports/statistiques");
      setStats(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaChartPie className="text-green-700" />
          Statistiques générales
        </h1>
        <p className="text-sm text-gray-500">
          Vue d'ensemble de la DRSP Haute Matsiatra
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Chargement...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            icon={<FaUsers />}
            label="Effectif total"
            value={stats?.effectifTotal}
            sousTexte="Fonctionnaires en activité"
          />
          <StatCard
            icon={<FaUserClock />}
            label="Agents stagiaires"
            value={stats?.stagiaires}
            sousTexte="En stage probatoire (art. 22)"
            couleur="text-amber-600"
          />
          <StatCard
            icon={<FaGavel />}
            label="Sanctions en cours"
            value={stats?.sanctionsEnCours}
            sousTexte="1er et 2e degré (art. 52)"
            couleur="text-red-600"
          />
          <StatCard
            icon={<FaCalendarAlt />}
            label="Congés en cours"
            value={stats?.congesEnCours}
            sousTexte="Toutes catégories confondues"
            couleur="text-blue-600"
          />
          <StatCard
            icon={<FaHourglassHalf />}
            label="Départs à la retraite (12 mois)"
            value={stats?.departsRetraitePrevus}
            sousTexte="Tous régimes (art. 75)"
            couleur="text-purple-600"
          />
          <StatCard
            icon={<FaUsers />}
            label="Positions particulières"
            value={stats?.positionsParticulieres}
            sousTexte="Détachement, disponibilité, hors cadre, drapeau"
            couleur="text-gray-600"
          />
        </div>
      )}
    </div>
  );
}