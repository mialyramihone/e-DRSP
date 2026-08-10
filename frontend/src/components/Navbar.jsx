import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { 
  FaUserCircle, 
  FaBell, 
  FaChevronDown, 
  FaSignOutAlt,
  FaCog,
  FaUserShield,
  FaUserCog,
  FaUserTie,
  FaUserGraduate,
  FaUserFriends,
  FaUser,
  FaUsers,
  FaQuestionCircle,
} from "react-icons/fa";
import { GoSidebarCollapse, GoSidebarExpand } from "react-icons/go";
import { useAuth } from "../context/AuthContext";

const ROLE_LABELS = {
  super_admin: "Super Administrateur",
  admin: "Administrateur",
  directeur: "Directeur",
  chef_rh: "Chef RH",
  responsable_RH: "Responsable RH",
  consultation: "Consultation",
};

const ROLE_ICONS = {
  super_admin: FaUserShield,
  admin: FaUserCog,
  directeur: FaUserTie,
  chef_rh: FaUserGraduate,
  responsable_RH: FaUserFriends,
  consultation: FaUser,
};

const ROLE_COLORS = {
  super_admin: "text-purple-600",
  admin: "text-blue-600",
  directeur: "text-indigo-600",
  chef_rh: "text-green-600",
  responsable_RH: "text-teal-600",
  consultation: "text-gray-600",
};

const ROLE_BADGE_COLORS = {
  super_admin: "bg-purple-100 text-purple-800",
  admin: "bg-blue-100 text-blue-800",
  directeur: "bg-indigo-100 text-indigo-800",
  chef_rh: "bg-green-100 text-green-800",
  responsable_RH: "bg-teal-100 text-teal-800",
  consultation: "bg-gray-100 text-gray-800",
};

export default function Navbar({ onToggleSidebar, isSidebarOpen }) {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const notificationRef = useRef(null);

  const notifications = [
    { id: 1, message: "Nouvelle demande de validation", time: "Il y a 5 min", read: false },
    { id: 2, message: "3 comptes en attente d'approbation", time: "Il y a 15 min", read: false },
    { id: 3, message: "Mise à jour du système disponible", time: "Il y a 2 heures", read: true },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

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

  const handleLogout = async () => {
    setIsProfileOpen(false);
    await logout();
    navigate("/login");
  };

  const handleProfileClick = () => {
    setIsProfileOpen(!isProfileOpen);
    setIsNotificationOpen(false);
  };

  const handleNotificationClick = () => {
    setIsNotificationOpen(!isNotificationOpen);
    setIsProfileOpen(false);
  };

  const getRoleIcon = (role) => {
    const Icon = ROLE_ICONS[role] || FaUser;
    return <Icon className="text-sm" />;
  };

  const getRoleColor = (role) => ROLE_COLORS[role] || "text-gray-600";
  const getRoleBadgeColor = (role) => ROLE_BADGE_COLORS[role] || "bg-gray-100 text-gray-800";

  return (
    <nav className="h-16 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-4 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-green-700 transition-all duration-200 group"
          aria-label={isSidebarOpen ? "Réduire le menu" : "Agrandir le menu"}
          title={isSidebarOpen ? "Réduire le menu" : "Agrandir le menu"}
        >
          {isSidebarOpen ? (
            <GoSidebarExpand className="text-[40px] group-hover:scale-110 transition-transform" />
          ) : (
            <GoSidebarCollapse className="text-5xl group-hover:scale-110 transition-transform" />
          )}
        </button>
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-sm font-medium hidden sm:block">
            Direction Régionale de la Santé Publique Haute Matsiatra
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative" ref={notificationRef}>
          <button
            onClick={handleNotificationClick}
            className="relative p-2 text-gray-500 hover:text-green-700 transition-colors rounded-lg hover:bg-gray-100"
            aria-label="Notifications"
          >
            <FaBell className="text-lg" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotificationOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50">
              <div className="p-3 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-semibold text-gray-800">Notifications</h3>
                <button className="text-xs text-green-600 hover:text-green-800 font-medium">
                  Tout marquer comme lu
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer ${
                      !notif.read ? "bg-green-50" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${
                        !notif.read ? "bg-green-500" : "bg-gray-300"
                      }`} />
                      <div className="flex-1">
                        <p className={`text-sm ${!notif.read ? "font-semibold text-gray-800" : "text-gray-600"}`}>
                          {notif.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">{notif.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={handleProfileClick}
            className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1.5 transition-colors"
            aria-label="Menu utilisateur"
          >
            <div className="relative">
              <FaUserCircle className="text-2xl text-green-700" />
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-gray-700">
                {user?.name || "Utilisateur"}
              </p>
              <div className="flex items-center gap-1">
                
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${getRoleBadgeColor(user?.role)}`}>
                  {ROLE_LABELS[user?.role] || user?.role || "Invité"}
                </span>
              </div>
            </div>
            <FaChevronDown 
              className={`text-gray-400 text-xs transition-transform duration-200 hidden sm:block ${
                isProfileOpen ? "rotate-180" : ""
              }`} 
            />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
              <div className="p-4 bg-linear-to-r from-green-50 to-emerald-50 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <FaUserCircle className="text-4xl text-green-700" />
                  <div>
                    <p className="font-semibold text-gray-800">{user?.name || "Utilisateur"}</p>
                    <p className="text-sm text-gray-600">{user?.email || "email@example.com"}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getRoleBadgeColor(user?.role)} mt-1 inline-block`}>
                      {ROLE_LABELS[user?.role] || user?.role || "Invité"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-1">
                <button
                  onClick={() => { setIsProfileOpen(false); navigate("/profil"); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <FaUser className="text-green-700" />
                  Mon profil
                </button>

                {hasRole(["super_admin", "admin"]) && (
                  <button
                    onClick={() => { setIsProfileOpen(false); navigate("/admin/dashboard"); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <FaUsers className="text-green-700" />
                    Panel administration
                  </button>
                )}

                <button
                  onClick={() => { setIsProfileOpen(false); navigate("/parametres"); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <FaCog className="text-green-700" />
                  Paramètres
                </button>

                <button
                  onClick={() => { setIsProfileOpen(false); navigate("/aide"); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <FaQuestionCircle className="text-green-700" />
                  Aide & Support
                </button>

                <div className="border-t border-gray-100 my-1" />

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <FaSignOutAlt />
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