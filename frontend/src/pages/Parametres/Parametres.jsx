import { useState } from "react";
import {
  FaUserCog,
  FaBell,
  FaKey,
  FaSlidersH,
  FaCircle,
  FaSun,
  FaMoon,
  FaAdjust,
  FaGlobe,
  FaChevronRight,
  FaUser,
  FaEnvelope,
  FaShieldAlt,
  FaCheckCircle,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";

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

function Switch({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`
        relative inline-flex h-7 w-12 shrink-0 items-center rounded-full 
        transition-all duration-300 ease-in-out
        ${checked ? "bg-indigo-600" : "bg-gray-300 dark:bg-gray-600"}
        focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
        dark:focus:ring-offset-gray-800
      `}
    >
      <span
        className={`
          inline-block h-5 w-5 transform rounded-full bg-white shadow-lg 
          transition-all duration-300 ease-in-out
          ${checked ? "translate-x-6" : "translate-x-1"}
        `}
      />
    </button>
  );
}

function SectionCard({ title, icon: Icon, description, children }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="flex items-center gap-3">
          {Icon && <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h2>
        </div>
        {description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-8">{description}</p>
        )}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

function SettingRow({ label, description, children, icon: Icon }) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 first:pt-0 last:pb-0 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="flex items-start gap-3 flex-1">
        {Icon && <Icon className="w-5 h-5 text-gray-400 dark:text-gray-500 mt-0.5" />}
        <div>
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
        flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium 
        transition-all duration-200 whitespace-nowrap w-full
        ${isActive 
          ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" 
          : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
        }
      `}
    >
      <tab.icon className={`w-4 h-4 ${isActive ? "text-white" : "text-gray-500 dark:text-gray-400"}`} />
      {tab.label}
      {isActive && <FaChevronRight className="w-3 h-3 ml-auto opacity-60" />}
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
        flex flex-col items-center justify-center gap-2 rounded-lg border-2 p-4 
        transition-all duration-200 hover:scale-105
        ${isActive
          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-md"
          : "border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800"
        }
      `}
    >
      <option.icon className={`w-6 h-6 ${isActive ? "text-indigo-600 dark:text-indigo-400" : ""}`} />
      <span className="text-xs font-medium">{option.label}</span>
    </button>
  );
}

export default function Parametres() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  const [activeTab, setActiveTab] = useState("compte");
  const [notifPrefs, setNotifPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem("notif_prefs");
      return saved ? JSON.parse(saved) : { email: true, push: true, sms: false, frequence: "immediate" };
    } catch {
      return { email: true, push: true, sms: false, frequence: "immediate" };
    }
  });
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    return Number(localStorage.getItem("items_per_page")) || 25;
  });
  const [message, setMessage] = useState(null);

  const showSaved = () => {
    setMessage(t("saved"));
    setTimeout(() => setMessage(null), 2000);
  };

  const saveNotifPrefs = (next) => {
    setNotifPrefs(next);
    localStorage.setItem("notif_prefs", JSON.stringify(next));
    showSaved();
  };

  const saveItemsPerPage = (value) => {
    setItemsPerPage(value);
    localStorage.setItem("items_per_page", String(value));
    showSaved();
  };

  const TABS = [
    { id: "compte", label: t("account"), icon: FaUserCog },
    { id: "notifications", label: t("notifications"), icon: FaBell },
    { id: "permissions", label: t("permissions"), icon: FaKey },
    { id: "config", label: t("systemConfig"), icon: FaSlidersH },
  ];

  const THEME_OPTIONS = [
    { id: "clair", label: t("light"), icon: FaSun },
    { id: "sombre", label: t("dark"), icon: FaMoon },
    { id: "auto", label: t("auto"), icon: FaAdjust },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-linear-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              {t("settings")}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {t("settingsSubtitle")}
            </p>
          </div>
          {message && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 dark:bg-green-900/40 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800 animate-in fade-in slide-in-from-right-5 duration-300">
              <FaCheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">{message}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="lg:w-64 shrink-0">
          <div className="sticky top-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-2 shadow-sm">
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
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6">
          {activeTab === "compte" && (
            <SectionCard title={t("account")} icon={FaUserCog}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                    <FaUser className="w-4 h-4" />
                    <p className="text-xs font-medium uppercase tracking-wider">{t("name")}</p>
                  </div>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {user?.name || "-"}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                    <FaEnvelope className="w-4 h-4" />
                    <p className="text-xs font-medium uppercase tracking-wider">{t("email")}</p>
                  </div>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {user?.email || "-"}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                    <FaShieldAlt className="w-4 h-4" />
                    <p className="text-xs font-medium uppercase tracking-wider">{t("role")}</p>
                  </div>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {ROLE_LABELS[user?.role] || user?.role || "-"}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                    <FaCircle className="w-3 h-3 text-green-500" />
                    <p className="text-xs font-medium uppercase tracking-wider">{t("accountStatus")}</p>
                  </div>
                  <p className="text-base font-semibold text-green-600 dark:text-green-400 flex items-center gap-2">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    {t("active")}
                  </p>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <a
                  href="/profil"
                  className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                >
                  {t("editProfile")}
                  <FaChevronRight className="w-3 h-3" />
                </a>
              </div>
            </SectionCard>
          )}

          {activeTab === "notifications" && (
            <SectionCard title={t("notifications")} icon={FaBell}>
              <SettingRow 
                label={t("emailNotif")} 
                description={t("emailNotifDesc")}
                icon={FaEnvelope}
              >
                <Switch
                  checked={notifPrefs.email}
                  onChange={(v) => saveNotifPrefs({ ...notifPrefs, email: v })}
                />
              </SettingRow>
              <SettingRow 
                label={t("pushNotif")} 
                description={t("pushNotifDesc")}
                icon={FaBell}
              >
                <Switch
                  checked={notifPrefs.push}
                  onChange={(v) => saveNotifPrefs({ ...notifPrefs, push: v })}
                />
              </SettingRow>
              <SettingRow 
                label={t("smsNotif")} 
                description={t("smsNotifDesc")}
                icon={FaGlobe}
              >
                <Switch
                  checked={notifPrefs.sms}
                  onChange={(v) => saveNotifPrefs({ ...notifPrefs, sms: v })}
                />
              </SettingRow>
              <SettingRow label={t("frequency")} icon={FaSlidersH}>
                <select
                  className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  value={notifPrefs.frequence}
                  onChange={(e) => saveNotifPrefs({ ...notifPrefs, frequence: e.target.value })}
                >
                  <option value="immediate">{t("immediate")}</option>
                  <option value="quotidienne">{t("daily")}</option>
                  <option value="hebdomadaire">{t("weekly")}</option>
                </select>
              </SettingRow>
            </SectionCard>
          )}

          {activeTab === "permissions" && (
            <SectionCard
              title={t("permissions")}
              icon={FaKey}
              description={`${t("yourRole")}: ${ROLE_LABELS[user?.role] || user?.role}`}
            >
              <div className="space-y-2">
                {(ROLE_PERMISSIONS[user?.role] || []).map((perm) => (
                  <div 
                    key={perm} 
                    className="flex items-center gap-3 px-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <FaCircle className="w-2 h-2 text-indigo-500 dark:text-indigo-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{perm}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-2">
                  <span className="w-1 h-1 bg-gray-400 rounded-full" />
                  {t("contactAdmin")}
                </p>
              </div>
            </SectionCard>
          )}

          {activeTab === "config" && (
            <>
              <SectionCard title={t("theme")} icon={FaAdjust}>
                <div className="grid grid-cols-3 gap-4">
                  {THEME_OPTIONS.map((option) => (
                    <ThemeOption
                      key={option.id}
                      option={option}
                      theme={theme}
                      setTheme={setTheme}
                    />
                  ))}
                </div>
              </SectionCard>

              <SectionCard title={t("language")} icon={FaGlobe}>
                <SettingRow label={t("language")}>
                  <select
                    className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all min-w-40"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option value="fr">🇫🇷 Français</option>
                    <option value="en">🇬🇧 English</option>
                    <option value="mg">🇲🇬 Malagasy</option>
                  </select>
                </SettingRow>
              </SectionCard>

              <SectionCard title={t("systemConfig")} icon={FaSlidersH}>
                <SettingRow 
                  label={t("itemsPerPage")}
                  description={t("itemsPerPageDesc")}
                >
                  <select
                    className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    value={itemsPerPage}
                    onChange={(e) => saveItemsPerPage(Number(e.target.value))}
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </SettingRow>
              </SectionCard>
            </>
          )}
        </div>
      </div>
    </div>
  );
}