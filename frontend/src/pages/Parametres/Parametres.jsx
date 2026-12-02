import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaUserCog,
  FaBell,
  FaKey,
  FaCircle,
  FaSun,
  FaMoon,
  FaAdjust,
  FaChevronRight,
  FaUser,
  FaEnvelope,
  FaShieldAlt,
  FaCheckCircle,
  FaLock,
  FaPalette,
  FaLanguage,
  FaSignOutAlt,
  FaDownload,
  FaDesktop,
  FaMobileAlt,
  FaExclamationTriangle,
  FaSpinner,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import api from "../../lib/api";

const ROLE_LABELS = {
  super_admin: "Super Administrateur",
  admin: "Administrateur",
  directeur: "Directeur",
  chef_rh: "Chef RH",
  responsable_RH: "Responsable RH",
  consultation: "Consultation",
};

const ROLE_PERMISSIONS = {
  super_admin: ["Accès total", "Gestion des comptes", "Configuration système", "Validation des dossiers"],
  admin: ["Gestion des comptes", "Validation des dossiers", "Accès aux rapports"],
  directeur: ["Validation des dossiers", "Accès aux rapports"],
  chef_rh: ["Gestion RH", "Validation des congés", "Accès aux rapports RH"],
  responsable_RH: ["Gestion RH", "Saisie des dossiers"],
  consultation: ["Lecture seule"],
};

const DEFAULT_PREFS = { notifications: { inApp: true, email: false } };

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

function tr(t, key, fallback) {
  try {
    const value = t(key);
    return value && value !== key ? value : fallback;
  } catch {
    return fallback;
  }
}

function timeAgo(iso) {
  if (!iso) return "";
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 604800) return `Il y a ${Math.floor(diff / 86400)} j`;
  return new Date(iso).toLocaleDateString("fr-FR");
}

function describeDevice(name = "") {
  const browser = /Edg\//.test(name)
    ? "Edge"
    : /OPR\//.test(name)
    ? "Opera"
    : /Firefox\//.test(name)
    ? "Firefox"
    : /Chrome\//.test(name)
    ? "Chrome"
    : /Safari\//.test(name)
    ? "Safari"
    : null;
  const os = /iPhone|iPad/.test(name)
    ? "iOS"
    : /Android/.test(name)
    ? "Android"
    : /Windows/.test(name)
    ? "Windows"
    : /Mac OS X/.test(name)
    ? "macOS"
    : /Linux/.test(name)
    ? "Linux"
    : null;
  if (!browser && !os) return name || "Session";
  return [browser, os].filter(Boolean).join(" · ");
}

const isMobileDevice = (name = "") => /iPhone|iPad|Android|Mobile/.test(name);

function Switch({ checked, onChange, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`
        relative inline-flex h-6 w-11 shrink-0 items-center rounded-full
        transition-colors duration-200 ease-in-out
        ${checked ? "bg-emerald-600" : "bg-gray-200 dark:bg-gray-700"}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2
        dark:focus:ring-offset-gray-900
      `}
    >
      <span
        className={`
          inline-block h-4 w-4 transform rounded-full bg-white shadow-sm
          transition-transform duration-200 ease-in-out
          ${checked ? "translate-x-6" : "translate-x-1"}
        `}
      />
    </button>
  );
}

function SectionCard({ title, icon: Icon, description, children }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
              <Icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            </div>
          )}
          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h2>
            {description && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
            )}
          </div>
        </div>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

function SettingRow({ label, description, children, icon: Icon }) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 first:pt-0 last:pb-0 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        {Icon && <Icon className="w-4 h-4 text-gray-400 dark:text-gray-500 mt-0.5 shrink-0" />}
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{label}</p>
          {description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
          )}
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function TabButton({ tab, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(tab.id)}
      className={`
        relative flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium
        transition-colors duration-150 w-full text-left shrink-0
        ${isActive
          ? "bg-emerald-600 text-white"
          : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200"
        }
      `}
    >
      <tab.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-gray-400 dark:text-gray-500"}`} />
      <span className="truncate">{tab.label}</span>
    </button>
  );
}

function ThemeOption({ option, theme, setTheme }) {
  const isActive = theme === option.id;
  return (
    <button
      type="button"
      onClick={() => setTheme(option.id)}
      className={`
        flex flex-col items-center justify-center gap-2 rounded-lg border p-4
        transition-colors duration-150
        ${isActive
          ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-500/10"
          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50"
        }
      `}
    >
      <option.icon className={`w-4 h-4 ${isActive ? "text-emerald-600 dark:text-emerald-400" : "text-gray-400 dark:text-gray-500"}`} />
      <span className={`text-xs font-medium ${isActive ? "text-emerald-700 dark:text-emerald-300" : "text-gray-600 dark:text-gray-400"}`}>
        {option.label}
      </span>
    </button>
  );
}

function InfoTile({ icon: Icon, label, value, badge }) {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1.5">
        <Icon className="w-3 h-3" />
        <p className="text-[10px] font-semibold uppercase tracking-wider">{label}</p>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{value}</p>
        {badge}
      </div>
    </div>
  );
}

export default function Parametres() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  const [activeTab, setActiveTab] = useState("compte");
  const [message, setMessage] = useState(null);

  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [testing, setTesting] = useState(false);

  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [pwdError, setPwdError] = useState(null);
  const [pwdSaving, setPwdSaving] = useState(false);

  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);

  const flash = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 2500);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get("/me/preferences");
        if (!cancelled && data?.data) setPrefs(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setPrefsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveNotifPref = async (key, value) => {
    const previous = prefs;
    setPrefs({ ...prefs, notifications: { ...prefs.notifications, [key]: value } });
    try {
      await api.put("/me/preferences", { notifications: { [key]: value } });
      flash(tr(t, "saved", "Enregistré"));
    } catch (err) {
      console.error(err);
      setPrefs(previous);
      flash(err.response?.data?.message || "Échec de l'enregistrement", "error");
    }
  };

  const sendTestNotification = async () => {
    try {
      setTesting(true);
      await api.post("/me/notifications/test");
      window.dispatchEvent(new Event("notifications:changed"));
      flash("Notification de test envoyée");
    } catch (err) {
      console.error(err);
      flash(err.response?.data?.message || "Échec de l'envoi", "error");
    } finally {
      setTesting(false);
    }
  };

  const loadSessions = async () => {
    try {
      setSessionsLoading(true);
      const { data } = await api.get("/me/sessions");
      setSessions(data.data || []);
    } catch (err) {
      console.error(err);
      flash("Impossible de charger les sessions", "error");
    } finally {
      setSessionsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "securite") loadSessions();
  }, [activeTab]);

  const revokeSession = async (id) => {
    if (!window.confirm("Déconnecter cet appareil ?")) return;
    try {
      await api.delete(`/me/sessions/${id}`);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      flash("Session révoquée");
    } catch (err) {
      console.error(err);
      flash(err.response?.data?.message || "Échec de la révocation", "error");
    }
  };

  const revokeOthers = async () => {
    if (!window.confirm("Déconnecter tous les autres appareils ?")) return;
    try {
      await api.delete("/me/sessions");
      setSessions((prev) => prev.filter((s) => s.current));
      flash("Autres sessions révoquées");
    } catch (err) {
      console.error(err);
      flash(err.response?.data?.message || "Échec de la révocation", "error");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError(null);

    if (pwd.next.length < 8) {
      setPwdError("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (pwd.next !== pwd.confirm) {
      setPwdError("La confirmation ne correspond pas au nouveau mot de passe.");
      return;
    }

    try {
      setPwdSaving(true);
      await api.put("/me/password", {
        current_password: pwd.current,
        password: pwd.next,
        password_confirmation: pwd.confirm,
      });
      setPwd({ current: "", next: "", confirm: "" });
      flash("Mot de passe modifié");
      loadSessions();
    } catch (err) {
      const errors = err.response?.data?.errors;
      setPwdError(
        (errors && Object.values(errors).flat()[0]) ||
          err.response?.data?.message ||
          "Échec de la modification."
      );
    } finally {
      setPwdSaving(false);
    }
  };

  const handleLogout = async () => {
    if (!logout) return;
    if (window.confirm("Voulez-vous vraiment vous déconnecter ?")) {
      await logout();
    }
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      compte: {
        nom: user?.name,
        email: user?.email,
        role: ROLE_LABELS[user?.role] || user?.role,
      },
      preferences: {
        notifications: prefs.notifications,
        theme,
        langue: language,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mes_donnees_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const TABS = [
    { id: "compte", label: tr(t, "account", "Compte"), icon: FaUserCog },
    { id: "notifications", label: tr(t, "notifications", "Notifications"), icon: FaBell },
    { id: "securite", label: "Sécurité", icon: FaShieldAlt },
    { id: "apparence", label: "Apparence", icon: FaPalette },
    { id: "permissions", label: tr(t, "permissions", "Permissions"), icon: FaKey },
  ];

  const THEME_OPTIONS = [
    { id: "clair", label: tr(t, "light", "Clair"), icon: FaSun },
    { id: "sombre", label: tr(t, "dark", "Sombre"), icon: FaMoon },
    { id: "auto", label: tr(t, "auto", "Auto"), icon: FaAdjust },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* HEADER */}
        <div className="mb-8 pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaUserCog className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  {tr(t, "settings", "Paramètres")}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {tr(t, "settingsSubtitle", "Gérez vos préférences et la sécurité de votre compte")}
                </p>
              </div>
            </div>
            {message && (
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md border ${
                  message.type === "error"
                    ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20"
                    : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20"
                }`}
              >
                {message.type === "error" ? (
                  <FaExclamationTriangle className="w-3.5 h-3.5" />
                ) : (
                  <FaCheckCircle className="w-3.5 h-3.5" />
                )}
                <span className="text-xs font-medium">{message.text}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">

          {/* SIDEBAR */}
          <aside className="lg:w-60 shrink-0">
            <div className="lg:sticky lg:top-6">
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-1.5 shadow-sm flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
                {TABS.map((tab) => (
                  <TabButton
                    key={tab.id}
                    tab={tab}
                    isActive={activeTab === tab.id}
                    onClick={setActiveTab}
                  />
                ))}
              </div>
            </div>
          </aside>

          {/* CONTENU */}
          <main className="flex-1 min-w-0 space-y-5">

            {/* ===== COMPTE ===== */}
            {activeTab === "compte" && (
              <>
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-600 flex items-center justify-center text-white font-semibold text-lg shrink-0">
                      {(user?.name || "?").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {user?.name || "-"}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {user?.email || "-"}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold uppercase tracking-wide">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {tr(t, "active", "Actif")}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] font-semibold uppercase tracking-wide">
                          {ROLE_LABELS[user?.role] || user?.role || "-"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <SectionCard title={tr(t, "account", "Compte")} icon={FaUserCog}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InfoTile icon={FaUser} label={tr(t, "name", "Nom")} value={user?.name || "-"} />
                    <InfoTile icon={FaEnvelope} label={tr(t, "email", "Email")} value={user?.email || "-"} />
                    <InfoTile icon={FaShieldAlt} label={tr(t, "role", "Rôle")} value={ROLE_LABELS[user?.role] || user?.role || "-"} />
                    <InfoTile
                      icon={FaCircle}
                      label={tr(t, "accountStatus", "Statut")}
                      value={tr(t, "active", "Actif")}
                      badge={<span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
                    />
                  </div>
                  <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800 flex items-center gap-4">
                    <Link
                      to="/profil"
                      className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors group"
                    >
                      {tr(t, "editProfile", "Modifier le profil")}
                      <FaChevronRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      <FaSignOutAlt className="w-3 h-3" />
                      Déconnexion
                    </button>
                  </div>
                </SectionCard>

                <SectionCard title="Mes données" icon={FaDownload} description="Obtenez une copie des informations de votre compte">
                  <SettingRow label="Télécharger mes données" description="Fichier JSON avec votre compte et vos préférences" icon={FaDownload}>
                    <button
                      onClick={handleExportData}
                      className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                    >
                      Exporter
                    </button>
                  </SettingRow>
                </SectionCard>
              </>
            )}

            {/* ===== NOTIFICATIONS ===== */}
            {activeTab === "notifications" && (
              <SectionCard
                title={tr(t, "notifications", "Notifications")}
                icon={FaBell}
                description="Choisissez comment vous souhaitez être prévenu"
              >
                <SettingRow
                  label="Dans l'application"
                  description="Afficher les alertes dans la cloche et la page Notifications"
                  icon={FaBell}
                >
                  <Switch
                    checked={prefs.notifications.inApp}
                    disabled={prefsLoading}
                    onChange={(v) => saveNotifPref("inApp", v)}
                  />
                </SettingRow>
                <SettingRow
                  label={tr(t, "emailNotif", "Notifications par email")}
                  description={`Recevoir un email pour chaque événement${user?.email ? ` (${user.email})` : ""}`}
                  icon={FaEnvelope}
                >
                  <Switch
                    checked={prefs.notifications.email}
                    disabled={prefsLoading}
                    onChange={(v) => saveNotifPref("email", v)}
                  />
                </SettingRow>
                <SettingRow
                  label="Tester mes préférences"
                  description="Envoie une notification de test avec vos réglages actuels"
                  icon={FaCheckCircle}
                >
                  <button
                    onClick={sendTestNotification}
                    disabled={testing}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                  >
                    {testing && <FaSpinner className="animate-spin w-3 h-3" />}
                    Envoyer un test
                  </button>
                </SettingRow>
                <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800">
                  <Link
                    to="/notifications"
                    className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors group"
                  >
                    Voir mes notifications
                    <FaChevronRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </SectionCard>
            )}

            {/* ===== SECURITE ===== */}
            {activeTab === "securite" && (
              <>
                <SectionCard title="Mot de passe" icon={FaLock} description="Les autres appareils seront déconnectés après la modification">
                  <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                        Mot de passe actuel
                      </label>
                      <input
                        type="password"
                        autoComplete="current-password"
                        value={pwd.current}
                        onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
                        className={inputBase}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                        Nouveau mot de passe
                      </label>
                      <input
                        type="password"
                        autoComplete="new-password"
                        value={pwd.next}
                        onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
                        className={inputBase}
                        placeholder="8 caractères minimum"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                        Confirmer le nouveau mot de passe
                      </label>
                      <input
                        type="password"
                        autoComplete="new-password"
                        value={pwd.confirm}
                        onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                        className={inputBase}
                        required
                      />
                    </div>

                    {pwdError && (
                      <p className="text-xs text-red-600 dark:text-red-400">{pwdError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={pwdSaving}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
                    >
                      {pwdSaving && <FaSpinner className="animate-spin w-3 h-3" />}
                      Modifier le mot de passe
                    </button>
                  </form>
                </SectionCard>

                <SectionCard title="Sessions actives" icon={FaDesktop} description="Appareils connectés à votre compte">
                  {sessionsLoading ? (
                    <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center">
                      <FaSpinner className="animate-spin inline-block mr-2 w-3 h-3" />
                      Chargement…
                    </p>
                  ) : sessions.length === 0 ? (
                    <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center">
                      Aucune session active
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {sessions.map((session) => {
                        const Icon = isMobileDevice(session.name) ? FaMobileAlt : FaDesktop;
                        return (
                          <div
                            key={session.id}
                            className="flex items-center justify-between gap-3 p-3 rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0">
                                <Icon className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                    {describeDevice(session.name)}
                                  </p>
                                  {session.current && (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[9px] font-semibold uppercase tracking-wide shrink-0">
                                      Actuel
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                  {session.current
                                    ? "Actif maintenant"
                                    : timeAgo(session.lastUsedAt || session.createdAt)}
                                </p>
                              </div>
                            </div>
                            {!session.current && (
                              <button
                                onClick={() => revokeSession(session.id)}
                                className="text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors shrink-0"
                              >
                                Révoquer
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {sessions.some((s) => !s.current) && (
                    <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800">
                      <button
                        onClick={revokeOthers}
                        className="inline-flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                      >
                        <FaSignOutAlt className="w-3 h-3" />
                        Déconnecter tous les autres appareils
                      </button>
                    </div>
                  )}
                </SectionCard>
              </>
            )}

            {/* ===== APPARENCE ===== */}
            {activeTab === "apparence" && (
              <>
                <SectionCard title={tr(t, "theme", "Thème")} icon={FaPalette}>
                  <div className="grid grid-cols-3 gap-3">
                    {THEME_OPTIONS.map((option) => (
                      <ThemeOption key={option.id} option={option} theme={theme} setTheme={setTheme} />
                    ))}
                  </div>
                </SectionCard>

                {/* <SectionCard title={tr(t, "language", "Langue")} icon={FaLanguage}>
                  <SettingRow label={tr(t, "language", "Langue")} description="Choisissez votre langue d'affichage">
                    <select
                      className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all min-w-40"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                    >
                      <option value="fr">🇫🇷 Français</option>
                      <option value="en">🇬🇧 English</option>
                      <option value="mg">🇲🇬 Malagasy</option>
                    </select>
                  </SettingRow>
                </SectionCard> */}
              </>
            )}

            {/* ===== PERMISSIONS ===== */}
            {activeTab === "permissions" && (
              <SectionCard
                title={tr(t, "permissions", "Permissions")}
                icon={FaKey}
                description={`${tr(t, "yourRole", "Votre rôle")}: ${ROLE_LABELS[user?.role] || user?.role}`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(ROLE_PERMISSIONS[user?.role] || []).map((perm) => (
                    <div
                      key={perm}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 rounded-lg"
                    >
                      <FaCheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{perm}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800 flex items-start gap-2">
                  <FaLock className="w-3 h-3 text-gray-400 dark:text-gray-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
                    {tr(t, "contactAdmin", "Contactez un administrateur pour modifier vos permissions.")}
                  </p>
                </div>
              </SectionCard>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}