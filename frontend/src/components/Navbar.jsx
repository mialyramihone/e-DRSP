import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBell,
  FaChevronDown,
  FaSignOutAlt,
  FaCog,
  FaUser,
  FaUsers,
  FaQuestionCircle,
  FaMoon,
  FaSun,
  FaCheckCircle,
} from "react-icons/fa";
import { GoSidebarCollapse, GoSidebarExpand } from "react-icons/go";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../lib/api";

const ROLE_LABELS = {
  super_admin: "Super Administrateur",
  admin: "Administrateur",
  directeur: "Directeur",
  chef_rh: "Chef RH",
  responsable_RH: "Responsable RH",
  consultation: "Consultation",
};

function timeAgo(iso) {
  if (!iso) return "";
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 604800) return `Il y a ${Math.floor(diff / 86400)} j`;
  return new Date(iso).toLocaleDateString("fr-FR");
}

export default function Navbar({ onToggleSidebar, isSidebarOpen }) {
  const { user, logout, hasRole } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const profileMenuRef = useRef(null);
  const notificationRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get("/notifications", { params: { per_page: 5 } });
      setNotifications(data.data || []);
      setUnreadCount(data.unread_count ?? 0);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!user) return;

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    window.addEventListener("notifications:changed", fetchNotifications);

    return () => {
      clearInterval(interval);
      window.removeEventListener("notifications:changed", fetchNotifications);
    };
  }, [user?.id]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      await fetchNotifications();
      window.dispatchEvent(new Event("notifications:changed"));
    } catch (err) {
      console.error(err);
    }
  };

  const openNotification = async (notif) => {
    try {
      if (!notif.read) await api.patch(`/notifications/${notif.id}/read`);
    } catch (err) {
      console.error(err);
    }
    setIsNotificationOpen(false);
    await fetchNotifications();
    navigate(notif.link || "/notifications");
  };

  const handleLogout = async () => {
    setIsProfileOpen(false);
    await logout();
    navigate("/login");
  };

  const toggleTheme = () => {
    setTheme(theme === "sombre" ? "clair" : "sombre");
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((w) => w.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const isDark = theme === "sombre";

  return (
    <nav className="h-16 flex items-center justify-between px-4 sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      {/* GAUCHE */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors shrink-0"
          aria-label={isSidebarOpen ? "Réduire le menu" : "Agrandir le menu"}
          title={isSidebarOpen ? "Réduire le menu" : "Agrandir le menu"}
        >
          {isSidebarOpen ? (
            <GoSidebarExpand className="w-6 h-6" />
          ) : (
            <GoSidebarCollapse className="w-6 h-6" />
          )}
        </button>

        <div className="hidden md:flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            DIRECTION REGIONAL DE LA SANTE PUBLIQUE HAUTE MATSIATRA
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
          aria-label="Changer de thème"
        >
          {isDark ? <FaSun className="w-4 h-4" /> : <FaMoon className="w-4 h-4" />}
        </button>

        {/* NOTIFICATIONS */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => {
              setIsNotificationOpen(!isNotificationOpen);
              setIsProfileOpen(false);
            }}
            className="relative p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Notifications"
          >
            <FaBell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-0.5 text-white text-[9px] font-bold rounded-full flex items-center justify-center bg-red-600 border-2 border-white dark:border-gray-900">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {isNotificationOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl overflow-hidden z-50 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-lg">
              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                  Notifications
                </h3>
                <button
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                  className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Tout marquer comme lu
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
                    Aucune notification
                  </p>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => openNotification(notif)}
                      className={`px-4 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0 cursor-pointer transition-colors ${
                        !notif.read
                          ? "bg-emerald-50/50 dark:bg-emerald-500/5 hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
                          : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${
                            !notif.read ? "bg-red-500" : "bg-gray-300 dark:bg-gray-600"
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm truncate ${
                              !notif.read
                                ? "font-semibold text-gray-900 dark:text-gray-100"
                                : "text-gray-600 dark:text-gray-400"
                            }`}
                          >
                            {notif.title}
                          </p>
                          {notif.message && (
                            <p className="text-xs mt-0.5 text-gray-500 dark:text-gray-400 line-clamp-2">
                              {notif.message}
                            </p>
                          )}
                          <p className="text-xs mt-1 text-gray-400 dark:text-gray-500">
                            {timeAgo(notif.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <button
                  onClick={() => {
                    setIsNotificationOpen(false);
                    navigate("/notifications");
                  }}
                  className="w-full text-center text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                >
                  Voir toutes les notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* PROFIL */}
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotificationOpen(false);
            }}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Menu utilisateur"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className="text-left hidden sm:block min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate max-w-32">
                {user?.name || "Utilisateur"}
              </p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate max-w-32">
                {ROLE_LABELS[user?.role] || user?.role || "Invité"}
              </p>
            </div>
            <FaChevronDown
              className={`w-2.5 h-2.5 text-gray-400 dark:text-gray-500 transition-transform duration-200 hidden sm:block ${
                isProfileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl overflow-hidden z-50 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-lg">
              <div className="px-4 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-emerald-600 flex items-center justify-center text-white font-semibold shrink-0">
                    {getInitials(user?.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {user?.name || "Utilisateur"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user?.email || "email@example.com"}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                      <FaCheckCircle className="w-2.5 h-2.5" />
                      {ROLE_LABELS[user?.role] || user?.role || "Invité"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-1.5">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate("/profil");
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <FaUser className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Mon profil
                </button>

                {hasRole(["super_admin", "admin"]) && (
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      navigate("/admin/dashboard");
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <FaUsers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Panel administration
                  </button>
                )}

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate("/parametres");
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <FaCog className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Paramètres
                </button>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate("/aide");
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <FaQuestionCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Aide & Support
                </button>

                <div className="h-px bg-gray-100 dark:bg-gray-800 my-1.5" />

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                >
                  <FaSignOutAlt className="w-3.5 h-3.5" />
                  Déconnexion
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}