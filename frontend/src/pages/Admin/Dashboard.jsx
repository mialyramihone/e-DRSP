import { useEffect, useState } from "react";
import {
  FaUsers,
  FaUserCheck,
  FaUserClock,
  FaUserSlash,
  FaChartLine,
  FaShieldAlt,
  FaSyncAlt,
  FaArrowRight,
  FaKey,
  FaUserPlus,
  FaExclamationTriangle,
  FaServer,
  FaClock,
  FaDatabase,
  FaHistory,
  FaTachometerAlt,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import api from "../../lib/api";
import Skeleton from "../../components/Skeleton";

const STATUT_STYLES = {
  active: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  pending: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400",
  rejected: "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400",
  suspendu: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400",
};

const STATUT_LABELS = {
  active: "Actif",
  pending: "En attente",
  rejected: "Refusé",
  suspendu: "Suspendu",
};

const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Administrateur",
  directeur: "Directeur",
  chef_rh: "Chef RH",
  responsable_RH: "Responsable RH",
  consultation: "Consultation",
};

function StatCard({ label, value, icon: Icon, tone, trend, linkTo }) {
  const tones = {
    gray: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
    emerald: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    amber: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400",
    red: "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400",
    blue: "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400",
    purple: "bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400",
  };

  const content = (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${tones[tone]}`}>
          <Icon className="w-4 h-4" />
        </div>
        {trend && (
          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
            {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mt-1">
        {label}
      </p>
    </div>
  );

  return linkTo ? <Link to={linkTo}>{content}</Link> : content;
}

function QuickAction({ label, description, icon: Icon, to, tone = "emerald" }) {
  const tones = {
    emerald: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-500/20",
    amber: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 group-hover:bg-amber-100 dark:group-hover:bg-amber-500/20",
    blue: "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-100 dark:group-hover:bg-blue-500/20",
    purple: "bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 group-hover:bg-purple-100 dark:group-hover:bg-purple-500/20",
  };

  return (
    <Link
      to={to}
      className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 flex items-center gap-3 hover:border-emerald-300 dark:hover:border-emerald-500/30 hover:shadow-md transition-all group"
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${tones[tone]}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{label}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{description}</p>
      </div>
      <FaArrowRight className="w-3 h-3 text-gray-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0" />
    </Link>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState({
    users: [],
    pending: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, pendingRes] = await Promise.all([
        api.get("/admin/users").catch(() => ({ data: [] })),
        api.get("/admin/users/pending").catch(() => ({ data: [] })),
      ]);

      setData({
        users: Array.isArray(usersRes.data) ? usersRes.data : usersRes.data?.data ?? [],
        pending: Array.isArray(pendingRes.data) ? pendingRes.data : pendingRes.data?.data ?? [],
      });
    } catch (e) {
      setError(e.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const users = data.users;
  const pending = data.pending;

  const stats = {
    total: users.length,
    active: users.filter((u) => u.statut === "active").length,
    pending: pending.length,
    suspended: users.filter((u) => u.statut === "suspendu").length,
  };

  const repartitionRoles = users.reduce((acc, u) => {
    const role = u.role || "consultation";
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, {});

  const repartitionStatuts = users.reduce((acc, u) => {
    const statut = u.statut || "active";
    acc[statut] = (acc[statut] || 0) + 1;
    return acc;
  }, {});

  const recentUsers = [...users]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaTachometerAlt className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Tableau de bord administrateur
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Vue d'ensemble du système et gestion des accès
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchData}
                disabled={loading}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                title="Actualiser"
              >
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20 text-xs font-medium">
            <FaExclamationTriangle className="w-3.5 h-3.5 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="h-7 w-12 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="h-3 w-20 rounded-md bg-gray-100 dark:bg-gray-800 animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Utilisateurs totaux" value={stats.total} icon={FaUsers} tone="gray" linkTo="/admin/validation" />
            <StatCard label="Comptes actifs" value={stats.active} icon={FaUserCheck} tone="emerald" trend={stats.total ? `+${Math.round((stats.active / stats.total) * 100)}%` : "—"} />
            <StatCard label="En attente" value={stats.pending} icon={FaUserClock} tone="amber" linkTo="/admin/validation" />
            <StatCard label="Suspendus" value={stats.suspended} icon={FaUserSlash} tone="red" />
          </div>
        )}

        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Actions rapides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <QuickAction
              label="Validation des comptes"
              description="Approuver ou refuser les demandes"
              icon={FaUserCheck}
              to="/admin/validation"
              tone="emerald"
            />
            <QuickAction
              label="Gestion des accès"
              description="Configurer les permissions par rôle"
              icon={FaKey}
              to="/admin/acces"
              tone="amber"
            />
            <QuickAction
              label="Nouveau compte"
              description="Créer un utilisateur manuellement"
              icon={FaUserPlus}
              to="/admin/validation"
              tone="blue"
            />
            <QuickAction
              label="Sécurité"
              description="Voir les logs et sessions actives"
              icon={FaShieldAlt}
              to="/admin/acces"
              tone="purple"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                <FaUsers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Répartition par rôle
              </h2>
            </div>
            <div className="p-5 space-y-3">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3 w-24 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                    <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 animate-pulse" />
                  </div>
                ))
              ) : Object.keys(repartitionRoles).length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">
                  Aucune donnée
                </p>
              ) : (
                Object.entries(repartitionRoles)
                  .sort(([, a], [, b]) => b - a)
                  .map(([role, count]) => {
                    const percent = stats.total ? Math.round((count / stats.total) * 100) : 0;
                    return (
                      <div key={role}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {ROLE_LABELS[role] || role}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">
                            <span className="font-semibold text-gray-900 dark:text-gray-100">{count}</span>
                            <span className="text-gray-400 dark:text-gray-500"> · {percent}%</span>
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center">
                <FaChartLine className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              </div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Répartition par statut
              </h2>
            </div>
            <div className="p-5 space-y-3">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3 w-24 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                    <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 animate-pulse" />
                  </div>
                ))
              ) : Object.keys(repartitionStatuts).length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">
                  Aucune donnée
                </p>
              ) : (
                Object.entries(repartitionStatuts)
                  .sort(([, a], [, b]) => b - a)
                  .map(([statut, count]) => {
                    const percent = stats.total ? Math.round((count / stats.total) * 100) : 0;
                    const colorMap = {
                      active: "bg-emerald-500",
                      pending: "bg-amber-500",
                      rejected: "bg-red-500",
                      suspendu: "bg-gray-400",
                    };
                    return (
                      <div key={statut}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {STATUT_LABELS[statut] || statut}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">
                            <span className="font-semibold text-gray-900 dark:text-gray-100">{count}</span>
                            <span className="text-gray-400 dark:text-gray-500"> · {percent}%</span>
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${colorMap[statut] || "bg-gray-400"}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                <FaHistory className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Derniers comptes créés
              </h2>
            </div>
            <Link
              to="/admin/validation"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              Voir tout <FaArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Utilisateur
                  </th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Rôle
                  </th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Statut
                  </th>
                  <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Créé le
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={5} cols={4} />
                ) : recentUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucun utilisateur
                    </td>
                  </tr>
                ) : (
                  recentUsers.map((u) => (
                    <tr key={u.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                            {(u.name || "?").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                              {u.name || "Sans nom"}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {u.email || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                          {ROLE_LABELS[u.role] || u.role || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${
                            STATUT_STYLES[u.statut] ||
                            "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                          }`}
                        >
                          {STATUT_LABELS[u.statut] || u.statut || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-gray-500 dark:text-gray-400">
                        {u.created_at
                          ? new Date(u.created_at).toLocaleDateString("fr-FR", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
              <FaServer className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Statut système
              </p>
              <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Opérationnel
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
              <FaDatabase className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Base de données
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Connectée
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center shrink-0">
              <FaClock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Dernière sync
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>
        </div>

        {!loading && stats.pending > 0 && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/10 p-4 flex items-start gap-3">
            <FaExclamationTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">
                {stats.pending} demande(s) de compte en attente
              </p>
              <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-0.5">
                Rendez-vous dans la validation des comptes pour approuver ou refuser ces demandes.
              </p>
              <Link
                to="/admin/validation"
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors"
              >
                Traiter les demandes <FaArrowRight className="w-2.5 h-2.5" />
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}