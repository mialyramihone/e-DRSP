import { useState, useEffect, useCallback } from "react";
import {
  FaUsers,
  FaUserCheck,
  FaPlaneDeparture,
  FaUserClock,
  FaBrain,
  FaHourglassHalf,
  FaCalendarAlt,
  FaClock,
  FaFileAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaSyncAlt,
} from "react-icons/fa";
import {
  LineChart, Line, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

import Skeleton from "../../components/Skeleton";
import api from "../../lib/api";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

const ROLES_HISTORIQUE = {
  chef_saf: "Chef SAF",
  responsable_rh: "Responsable RH",
  chef_personnel: "Chef du personnel",
  directeur: "Directeur",
};

const MOIS_LONGS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

const PALETTE = ["#16a34a", "#22c55e", "#4ade80", "#86efac", "#bbf7d0", "#15803d", "#14532d", "#a3e635", "#9ca3af"];

const MOTIVATIONS = [
  "Passez une excellente journée de travail.",
  "Bonne journée, que votre service soit utile.",
  "Que cette journée soit productive et sereine.",
  "Excellente journée à vous, au service des citoyens.",
  "Bonne journée, votre travail compte.",
  "Que votre journée soit à la hauteur de vos efforts.",
  "Bonne journée, prenez soin de vous et des autres.",
  "Excellente journée, que tout se passe bien.",
];

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });

const formatHeure = (iso) => {
  const d = new Date(iso);
  const now = new Date();
  const jours = Math.round(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()) -
      new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000
  );
  if (jours <= 0) return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  if (jours === 1) return "Hier";
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
};


export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { theme } = useTheme();
  const { user } = useAuth();
  const isDark = theme === "sombre";

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/dashboard");
      setData(res.data);
    } catch (e) {
      console.error("Erreur de chargement du tableau de bord", e);
      setError(e.response?.data?.message || "Impossible de charger le tableau de bord.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const now = new Date();
  const moisCourant = now.getMonth();
  const annee = now.getFullYear();

  const periodeLabel =
    moisCourant === 0 ? `Janvier ${annee}` : `Janvier – ${MOIS_LONGS[moisCourant]} ${annee}`;
  const motivationDuJour =
    MOTIVATIONS[Math.floor(now.getTime() / 86400000) % MOTIVATIONS.length];
  const salutation = now.getHours() >= 18 ? "Bonsoir" : "Bonjour";
  const dateRaw = now.toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  const dateStr = dateRaw.charAt(0).toUpperCase() + dateRaw.slice(1);
  const firstName = (user?.name || "Utilisateur").split(" ")[0];


  const COLORS = {
    textPrimary: isDark ? "#f2f7f4" : "#111827",
    textSecondary: isDark ? "#9fb0a7" : "#6b7280",
    gridLine: isDark ? "#2a3830" : "#f3f4f6",
    axisLine: isDark ? "#2a3830" : "#e5e7eb",
    cardBg: isDark ? "#0e1512" : "#ffffff",
    cardBorder: isDark ? "#2a3830" : "#e5e7eb",
    cardShadow: isDark ? "0 1px 2px rgba(0,0,0,0.3)" : "0 1px 2px rgba(16,24,40,0.04)",
    accent: isDark ? "#34d399" : "#16a34a",
  };

  const cardStyle = {
    background: COLORS.cardBg,
    border: `1px solid ${COLORS.cardBorder}`,
    boxShadow: COLORS.cardShadow,
  };

  const tooltipStyle = {
    borderRadius: 8,
    border: `1px solid ${COLORS.cardBorder}`,
    fontSize: 11,
    background: COLORS.cardBg,
    color: COLORS.textPrimary,
  };

  const axisTick = { fontSize: 10, fill: COLORS.textSecondary };

  const typeTone = (type) => {
    if (type === "success")
      return isDark
        ? { bg: "rgba(16, 185, 129, 0.15)", color: "#34d399", icon: FaCheckCircle }
        : { bg: "#dcfce7", color: "#166534", icon: FaCheckCircle };
    if (type === "danger")
      return isDark
        ? { bg: "rgba(239, 68, 68, 0.15)", color: "#f87171", icon: FaTimesCircle }
        : { bg: "#fef2f2", color: "#b91c1c", icon: FaTimesCircle };
    return isDark
      ? { bg: "rgba(59, 130, 246, 0.15)", color: "#60a5fa", icon: FaFileAlt }
      : { bg: "#eff6ff", color: "#1d4ed8", icon: FaFileAlt };
  };

  if (loading && !data) return <Skeleton variant="dashboard" />;

  if (error && !data) {
    return (
      <div className="p-8 flex flex-col items-center gap-3 text-center">
        <p className="text-sm" style={{ color: COLORS.textSecondary }}>{error}</p>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
        >
          <FaSyncAlt className="w-3 h-3" /> Réessayer
        </button>
      </div>
    );
  }

  const {
    kpis: k,
    par_departement: parDepartement,
    par_poste: parPoste,
    par_age: parAge,
    proche_retraite: procheRetraite,
    seuil_mois: seuilMois,
    evolution: evolutionData,
    historique,
  } = data;

  const kpis = [
    { label: "Total employés", value: k.total, icon: FaUsers, tone: "#16a34a" },
    { label: "Employés actifs", value: k.actifs, icon: FaUserCheck, tone: "#22c55e" },
    { label: "En congé", value: k.en_conge, icon: FaPlaneDeparture, tone: "#f59e0b" },
    { label: "Retraités", value: k.retraites, icon: FaUserClock, tone: "#6b7280" },
    { label: "Prédictions réalisées", value: k.predictions, icon: FaBrain, tone: "#3b82f6" },
  ];

  const Vide = ({ children }) => (
    <p className="text-xs py-10 text-center" style={{ color: COLORS.textSecondary }}>{children}</p>
  );

  return (
    <div className="p-4 flex flex-col gap-3 bg-gray-50 dark:bg-gray-950 min-h-[calc(100vh-64px)]">
      
      <div
        className="rounded-2xl shrink-0 relative overflow-hidden"
        style={{
          background: isDark
            ? "linear-gradient(135deg, #0f2a1e 0%, #14532d 100%)"
            : "linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)",
          border: `1px solid ${isDark ? "#2a3830" : "#86efac"}`,
          boxShadow: isDark ? "0 8px 24px rgba(0,0,0,0.4)" : "0 8px 24px rgba(22,163,74,0.2)",
        }}
      >
        <div className="relative p-6 sm:p-8 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div
              className="inline-flex items-center gap-1.5 text-[10px] font-medium self-start px-2.5 py-1 rounded-full"
              style={{
                background: isDark ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.85)",
                color: isDark ? "#ffffff" : "#16a34a",
                border: `1px solid ${isDark ? "rgba(255,255,255,0.25)" : "rgba(22,163,74,0.3)"}`,
              }}
            >
              <FaCalendarAlt className="w-2.5 h-2.5" />
              {dateStr}
            </div>
            <button
              onClick={load}
              disabled={loading}
              title="Actualiser"
              className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-50"
              style={{
                background: isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.8)",
                color: isDark ? "#ffffff" : "#166534",
              }}
            >
              <FaSyncAlt className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
          <div>
            <h1
              style={{
                fontSize: "clamp(1.75rem, 3.5vw, 3rem)",
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                color: isDark ? "#ffffff" : "#052e16",
                margin: 0,
              }}
            >
              {salutation}, {firstName} !
            </h1>
            <p
              style={{
                fontSize: "1rem",
                marginTop: "0.5rem",
                marginBottom: 0,
                color: isDark ? "#a4b1aa" : "#166534",
              }}
            >
              {motivationDuJour}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <p className="text-xs px-3 py-2 rounded-lg" style={{ background: isDark ? "rgba(239,68,68,0.15)" : "#fef2f2", color: isDark ? "#f87171" : "#b91c1c" }}>
          Actualisation impossible : les données affichées peuvent ne pas être à jour.
        </p>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        {kpis.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-lg p-4 flex items-center gap-3" style={cardStyle}>
            <div className="p-2.5 rounded-lg shrink-0" style={{ background: `${tone}22`, color: tone }}>
              <Icon className="text-base" />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-bold leading-none" style={{ color: COLORS.textPrimary }}>
                {value}
              </p>
              <p className="text-[11px] mt-1 truncate" style={{ color: COLORS.textSecondary }}>
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 lg:col-span-4 rounded-lg p-4 flex flex-col" style={cardStyle}>
          <h2 className="text-sm font-semibold" style={{ color: COLORS.textPrimary }}>
            Répartition par service
          </h2>
          <p className="text-[10px] mb-2" style={{ color: COLORS.textSecondary }}>Personnel en service</p>
          {parDepartement.length === 0 ? (
            <Vide>Aucune donnée</Vide>
          ) : (
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={parDepartement} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gridLine} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={axisTick} axisLine={{ stroke: COLORS.axisLine }} />
                  <YAxis dataKey="name" type="category" width={110} tick={axisTick} axisLine={{ stroke: COLORS.axisLine }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" name="Employés" radius={[0, 6, 6, 0]}>
                    {parDepartement.map((d, i) => (
                      <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="col-span-12 lg:col-span-4 rounded-lg p-4 flex flex-col" style={cardStyle}>
          <h2 className="text-sm font-semibold" style={{ color: COLORS.textPrimary }}>
            Répartition par fonction
          </h2>
          <p className="text-[10px] mb-2" style={{ color: COLORS.textSecondary }}>Personnel en service</p>
          {parPoste.length === 0 ? (
            <Vide>Aucune donnée</Vide>
          ) : (
            <div className="flex items-center" style={{ height: 240 }}>
              <div className="w-1/2 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={parPoste} cx="50%" cy="50%" innerRadius={35} outerRadius={65} paddingAngle={3} dataKey="value">
                      {parPoste.map((d, i) => (
                        <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-1.5">
                {parPoste.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-[11px] gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: PALETTE[i % PALETTE.length] }} />
                      <span className="truncate" style={{ color: COLORS.textSecondary }}>{d.name}</span>
                    </div>
                    <span className="font-semibold" style={{ color: COLORS.textPrimary }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="col-span-12 lg:col-span-4 rounded-lg p-4 flex flex-col" style={cardStyle}>
          <h2 className="text-sm font-semibold" style={{ color: COLORS.textPrimary }}>
            Répartition par tranche d'âge
          </h2>
          <p className="text-[10px] mb-2" style={{ color: COLORS.textSecondary }}>Personnel en service</p>
          {parAge.length === 0 ? (
            <Vide>Aucune donnée</Vide>
          ) : (
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={parAge} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gridLine} />
                  <XAxis dataKey="name" tick={axisTick} axisLine={{ stroke: COLORS.axisLine }} />
                  <YAxis allowDecimals={false} tick={axisTick} axisLine={{ stroke: COLORS.axisLine }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" name="Employés" fill="#16a34a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 rounded-lg p-4 flex flex-col" style={cardStyle}>
          <div className="flex items-center justify-between mb-2 flex-wrap gap-1">
            <div className="flex items-center gap-1.5">
              <FaHourglassHalf style={{ color: "#f59e0b" }} className="text-xs" />
              <h2 className="text-sm font-semibold" style={{ color: COLORS.textPrimary }}>
                Employés proches de la retraite
              </h2>
              <span
                className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold"
                style={{
                  background: isDark ? "rgba(245,158,11,0.15)" : "#fffbeb",
                  color: isDark ? "#fbbf24" : "#b45309",
                }}
              >
                {procheRetraite.length}
              </span>
            </div>
            <span className="text-[10px]" style={{ color: COLORS.textSecondary }}>
              Date prévisionnelle calculée par le système · dans moins de {seuilMois} mois
            </span>
          </div>

          {procheRetraite.length === 0 ? (
            <Vide>Aucun employé proche de la retraite.</Vide>
          ) : (
            <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: 280 }}>
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr style={{ color: COLORS.textSecondary, borderBottom: `1px solid ${COLORS.cardBorder}` }}>
                    <th className="py-2 pr-3 font-medium">Nom</th>
                    <th className="py-2 pr-3 font-medium">Service</th>
                    <th className="py-2 pr-3 font-medium">Fonction</th>
                    <th className="py-2 pr-3 font-medium">Âge</th>
                    <th className="py-2 pr-3 font-medium">Départ prévu</th>
                    <th className="py-2 pr-3 font-medium">Fiabilité</th>
                    <th className="py-2 font-medium">Délai</th>
                  </tr>
                </thead>
                <tbody>
                  {procheRetraite.map((e) => {
                    const urgent = e.mois <= 6;
                    return (
                      <tr key={e.id} style={{ borderBottom: `1px solid ${COLORS.gridLine}` }}>
                        <td className="py-2 pr-3 font-medium" style={{ color: COLORS.textPrimary }}>{e.nom}</td>
                        <td className="py-2 pr-3" style={{ color: COLORS.textSecondary }}>{e.service}</td>
                        <td className="py-2 pr-3" style={{ color: COLORS.textSecondary }}>{e.poste}</td>
                        <td className="py-2 pr-3" style={{ color: COLORS.textPrimary }}>
                          {e.age != null ? `${e.age} ans` : "—"}
                        </td>
                        <td className="py-2 pr-3 whitespace-nowrap" style={{ color: COLORS.textSecondary }}>
                          {formatDate(e.date_depart)}
                        </td>
                        <td
                          className="py-2 pr-3 font-semibold"
                          style={{ color: e.fiabilite >= 80 ? COLORS.accent : e.fiabilite >= 60 ? "#b45309" : "#b91c1c" }}
                        >
                          {e.fiabilite}%
                        </td>
                        <td className="py-2">
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap"
                            style={{
                              background: urgent
                                ? isDark ? "rgba(239,68,68,0.15)" : "#fef2f2"
                                : isDark ? "rgba(245,158,11,0.15)" : "#fffbeb",
                              color: urgent
                                ? isDark ? "#f87171" : "#b91c1c"
                                : isDark ? "#fbbf24" : "#b45309",
                            }}
                          >
                            {e.mois <= 0 ? (e.phase === "atteinte" ? "Atteinte" : "Imminent") : `${e.mois} mois`}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 lg:col-span-7 rounded-lg p-4 flex flex-col" style={cardStyle}>
          <h2 className="text-sm font-semibold" style={{ color: COLORS.textPrimary }}>Évolution annuelle</h2>
          <p className="text-[10px] mb-2" style={{ color: COLORS.textSecondary }}>
            
          </p>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evolutionData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gridLine} />
                <XAxis dataKey="mois" tick={axisTick} axisLine={{ stroke: COLORS.axisLine }} />
                <YAxis allowDecimals={false} tick={axisTick} axisLine={{ stroke: COLORS.axisLine }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="recrutements" stroke="#16a34a" strokeWidth={2} dot={false} name="Recrutements" />
                <Line type="monotone" dataKey="departs" stroke="#dc2626" strokeWidth={2} dot={false} name="Départs" />
                <Line type="monotone" dataKey="conges" stroke="#f59e0b" strokeWidth={2} dot={false} name="Congés" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 rounded-lg p-4 flex flex-col" style={cardStyle}>
          <div className="flex items-center justify-between mb-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <FaClock style={{ color: COLORS.accent }} className="text-xs" />
              <h2 className="text-sm font-semibold" style={{ color: COLORS.textPrimary }}>Historique des actions</h2>
            </div>
          </div>
          {historique.length === 0 ? (
            <Vide>Aucune action enregistrée pour le moment.</Vide>
          ) : (
            <div className="overflow-y-auto space-y-2.5 pr-1" style={{ maxHeight: 260 }}>
              {historique.map((item) => {
                const tone = typeTone(item.type);
                const Icon = tone.icon;
                return (
                  <div key={item.id} className="flex items-start gap-2">
                    <div className="p-1.5 rounded-md shrink-0" style={{ background: tone.bg, color: tone.color }}>
                      <Icon className="text-[10px]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium truncate" style={{ color: COLORS.textPrimary }}>
                        {item.action}
                      </p>
                      <p className="text-[10px] truncate" style={{ color: COLORS.textSecondary }}>
                        <span style={{ color: isDark ? "#a4b1aa" : "#4b5563", fontWeight: 500 }}>{item.user_nom}</span>{" "}
                        <span style={{ color: COLORS.accent }}>({ROLES_HISTORIQUE[item.role] ?? item.role})</span>
                        {item.cible && <> → {item.cible}</>}
                      </p>
                    </div>
                    <span className="text-[9px] shrink-0" style={{ color: COLORS.textSecondary }}>
                      {formatHeure(item.created_at)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}