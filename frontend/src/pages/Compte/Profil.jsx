import { useState } from "react";
import {
  FaUserCircle,
  FaSave,
  FaTimes,
  FaLock,
  FaEnvelope,
  FaUser,
  FaShieldAlt,
  FaCheckCircle,
  FaArrowLeft,
  FaPhone,
  FaMapMarkerAlt,
  FaBriefcase,
  FaCalendarAlt,
  FaGlobe,
  FaBell,
  FaKey,
  FaFingerprint,
  FaHistory,
  FaDesktop,
  FaMobileAlt,
  FaTrashAlt,
  FaEye,
  FaEyeSlash,
  FaBuilding,
  FaLanguage,
  FaClock,
  FaChartLine,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";

const ROLE_LABELS = {
  super_admin: "Super Administrateur",
  admin: "Administrateur",
  directeur: "Directeur",
  chef_rh: "Chef RH",
  responsable_RH: "Responsable RH",
  consultation: "Consultation",
};

const SESSIONS = [
  { id: 1, device: "Chrome · Windows", location: "Antananarivo, MG", time: "Actif maintenant", current: true, icon: FaDesktop },
  { id: 2, device: "Safari · iPhone", location: "Antananarivo, MG", time: "Il y a 2 heures", current: false, icon: FaMobileAlt },
];

const ACTIVITIES = [
  { id: 1, action: "Connexion réussie", time: "Aujourd'hui à 09:14", type: "success" },
  { id: 2, action: "Mot de passe modifié", time: "Il y a 3 jours", type: "info" },
  { id: 3, action: "Profil mis à jour", time: "Il y a 1 semaine", type: "info" },
  { id: 4, action: "Nouvelle connexion détectée", time: "Il y a 2 semaines", type: "warning" },
];

const STATS = [
  { id: 1, label: "Connexions", value: "142", icon: FaChartLine, trend: "+12%" },
  { id: 2, label: "Documents", value: "38", icon: FaBriefcase, trend: "+3" },
  { id: 3, label: "Ancienneté", value: "2 ans", icon: FaCalendarAlt, trend: "" },
];

function Switch({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`
        relative inline-flex h-6 w-11 shrink-0 items-center rounded-full
        transition-colors duration-200 ease-in-out
        ${checked ? "bg-emerald-600" : "bg-gray-200 dark:bg-gray-700"}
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
        transition-colors duration-150 w-full text-left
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

function StatCard({ stat }) {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
      <div className="flex items-center justify-between mb-2">
        <stat.icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        {stat.trend && (
          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
            {stat.trend}
          </span>
        )}
      </div>
      <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mt-0.5">
        {stat.label}
      </p>
    </div>
  );
}

export default function Profil() {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState("infos");
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    bio: user?.bio || "",
    department: user?.department || "",
    language: "fr",
    timezone: "Indian/Antananarivo",
    password: "",
    password_confirmation: "",
    current_password: "",
  });
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [prefs, setPrefs] = useState({
    emailNotif: true,
    pushNotif: true,
    twoFactor: true,
    publicProfile: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      await updateProfile(form);
      setMessage({ type: "success", text: "Profil mis à jour avec succès." });
      setForm((f) => ({ ...f, password: "", password_confirmation: "", current_password: "" }));
      setShowPasswordForm(false);
    } catch (err) {
      const msg = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(" ")
        : err.response?.data?.message || "Erreur lors de la mise à jour.";
      setMessage({ type: "error", text: msg });
    } finally {
      setLoading(false);
    }
  };

  const userRole = user?.role || "consultation";
  const initials = (user?.name || "?").split(" ").map((n) => n.charAt(0)).slice(0, 2).join("").toUpperCase();

  const TABS = [
    { id: "infos", label: "Informations", icon: FaUser },
    { id: "securite", label: "Sécurité", icon: FaShieldAlt },
    { id: "preferences", label: "Préférences", icon: FaBell },
    { id: "sessions", label: "Sessions", icon: FaDesktop },
    { id: "activite", label: "Activité", icon: FaHistory },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        <div className="mb-8 pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-start gap-4">
              <Link
                to="/parametres"
                className="w-12 h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center shrink-0 transition-colors group"
                aria-label="Retour aux paramètres"
              >
                <FaArrowLeft className="w-4 h-4 text-white group-hover:-translate-x-0.5 transition-transform" />
              </Link>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Mon profil
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Gérez vos informations personnelles et votre sécurité
                </p>
              </div>
            </div>
            {message && (
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md border ${
                message.type === "success"
                  ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20"
                  : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20"
              }`}>
                {message.type === "success" ? (
                  <FaCheckCircle className="w-3.5 h-3.5" />
                ) : (
                  <FaTimes className="w-3.5 h-3.5" />
                )}
                <span className="text-xs font-medium">{message.text}</span>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-emerald-600 flex items-center justify-center text-white font-semibold text-lg shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate">
                {user?.name || "-"}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                {user?.email || "-"}
              </p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold uppercase tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Actif
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] font-semibold uppercase tracking-wide">
                  {ROLE_LABELS[userRole] || userRole}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {STATS.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">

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

              <div className="hidden lg:flex items-center gap-2 mt-4 px-3 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
                <FaFingerprint className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 leading-tight">
                  Compte vérifié et sécurisé
                </p>
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 space-y-5">

            {activeTab === "infos" && (
              <>
                <SectionCard title="Informations personnelles" icon={FaUser} description="Vos données d'identité">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Nom complet
                      </label>
                      <div className="relative">
                        <input
                          required
                          className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Votre nom complet"
                        />
                        <FaUser className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Email
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="votre@email.com"
                        />
                        <FaEnvelope className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Téléphone
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="+261 34 00 000 00"
                        />
                        <FaPhone className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Département
                      </label>
                      <div className="relative">
                        <input
                          className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                          value={form.department}
                          onChange={(e) => setForm({ ...form, department: e.target.value })}
                          placeholder="Ressources Humaines"
                        />
                        <FaBuilding className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Adresse
                      </label>
                      <div className="relative">
                        <input
                          className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                          value={form.address}
                          onChange={(e) => setForm({ ...form, address: e.target.value })}
                          placeholder="Antananarivo, Madagascar"
                        />
                        <FaMapMarkerAlt className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Biographie
                      </label>
                      <textarea
                        rows={3}
                        className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none resize-none"
                        value={form.bio}
                        onChange={(e) => setForm({ ...form, bio: e.target.value })}
                        placeholder="Quelques mots sur vous..."
                      />
                    </div>
                  </div>
                </SectionCard>

                <SectionCard title="Préférences régionales" icon={FaGlobe}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Langue
                      </label>
                      <div className="relative">
                        <select
                          className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none appearance-none"
                          value={form.language}
                          onChange={(e) => setForm({ ...form, language: e.target.value })}
                        >
                          <option value="fr">🇫🇷 Français</option>
                          <option value="en">🇬🇧 English</option>
                          <option value="mg">🇲🇬 Malagasy</option>
                        </select>
                        <FaLanguage className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5 pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Fuseau horaire
                      </label>
                      <div className="relative">
                        <select
                          className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none appearance-none"
                          value={form.timezone}
                          onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                        >
                          <option value="Indian/Antananarivo">Antananarivo (GMT+3)</option>
                          <option value="Europe/Paris">Paris (GMT+1)</option>
                          <option value="UTC">UTC</option>
                        </select>
                        <FaClock className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </SectionCard>
              </>
            )}

            {activeTab === "securite" && (
              <>
                <SectionCard title="Mot de passe" icon={FaKey} description="Modifiez votre mot de passe régulièrement">
                  {!showPasswordForm ? (
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
                    >
                      <FaLock className="w-3.5 h-3.5" />
                      Changer le mot de passe
                    </button>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          Mot de passe actuel
                        </label>
                        <div className="relative">
                          <input
                            type={showCurrentPassword ? "text" : "password"}
                            className="w-full pl-9 pr-10 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                            value={form.current_password}
                            onChange={(e) => setForm({ ...form, current_password: e.target.value })}
                            placeholder="Mot de passe actuel"
                          />
                          <FaLock className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPassword((s) => !s)}
                            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            {showCurrentPassword ? <FaEyeSlash className="w-3.5 h-3.5" /> : <FaEye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Nouveau mot de passe
                          </label>
                          <div className="relative">
                            <input
                              type={showNewPassword ? "text" : "password"}
                              minLength={8}
                              className="w-full pl-9 pr-10 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                              value={form.password}
                              onChange={(e) => setForm({ ...form, password: e.target.value })}
                              placeholder="Min. 8 caractères"
                            />
                            <FaKey className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword((s) => !s)}
                              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                              {showNewPassword ? <FaEyeSlash className="w-3.5 h-3.5" /> : <FaEye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Confirmation
                          </label>
                          <div className="relative">
                            <input
                              type="password"
                              className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                              value={form.password_confirmation}
                              onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                              placeholder="Confirmez"
                            />
                            <FaCheckCircle className="absolute left-3 top-3 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowPasswordForm(false)}
                          className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  )}
                </SectionCard>

                <SectionCard title="Authentification à deux facteurs" icon={FaFingerprint}>
                  <SettingRow
                    label="Activer la 2FA"
                    description="Ajoutez une couche de sécurité supplémentaire à votre compte"
                    icon={FaShieldAlt}
                  >
                    <Switch
                      checked={prefs.twoFactor}
                      onChange={(v) => setPrefs({ ...prefs, twoFactor: v })}
                    />
                  </SettingRow>
                </SectionCard>
              </>
            )}

            {activeTab === "preferences" && (
              <>
                <SectionCard title="Notifications" icon={FaBell} description="Gérez vos préférences de notification">
                  <SettingRow label="Notifications par email" icon={FaEnvelope}>
                    <Switch
                      checked={prefs.emailNotif}
                      onChange={(v) => setPrefs({ ...prefs, emailNotif: v })}
                    />
                  </SettingRow>
                  <SettingRow label="Notifications push" icon={FaBell}>
                    <Switch
                      checked={prefs.pushNotif}
                      onChange={(v) => setPrefs({ ...prefs, pushNotif: v })}
                    />
                  </SettingRow>
                </SectionCard>

                <SectionCard title="Confidentialité" icon={FaLock}>
                  <SettingRow
                    label="Profil public"
                    description="Rendre votre profil visible aux autres membres"
                    icon={FaEye}
                  >
                    <Switch
                      checked={prefs.publicProfile}
                      onChange={(v) => setPrefs({ ...prefs, publicProfile: v })}
                    />
                  </SettingRow>
                </SectionCard>
              </>
            )}

            {activeTab === "sessions" && (
              <SectionCard title="Sessions actives" icon={FaDesktop} description="Appareils connectés à votre compte">
                <div className="space-y-2.5">
                  {SESSIONS.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0">
                          <session.icon className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                              {session.device}
                            </p>
                            {session.current && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[9px] font-semibold uppercase tracking-wide shrink-0">
                                Actuel
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {session.location} · {session.time}
                          </p>
                        </div>
                      </div>
                      {!session.current && (
                        <button className="text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors shrink-0">
                          Révoquer
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {activeTab === "activite" && (
              <SectionCard title="Activité récente" icon={FaHistory} description="Historique de vos actions">
                <div className="space-y-2.5">
                  {ACTIVITIES.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50"
                    >
                      <div className={`w-2 h-2 rounded-full shrink-0 ${
                        activity.type === "success" ? "bg-emerald-500" :
                        activity.type === "warning" ? "bg-amber-500" :
                        "bg-gray-400"
                      }`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                          {activity.action}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {(activeTab === "infos" || (activeTab === "securite" && showPasswordForm)) && (
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <FaSave className="w-3.5 h-3.5" />
                      Enregistrer les modifications
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setForm({
                    name: user?.name || "",
                    email: user?.email || "",
                    phone: user?.phone || "",
                    address: user?.address || "",
                    bio: user?.bio || "",
                    department: user?.department || "",
                    language: "fr",
                    timezone: "Indian/Antananarivo",
                    password: "",
                    password_confirmation: "",
                    current_password: "",
                  })}
                  className="px-5 py-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Réinitialiser
                </button>
              </div>
            )}

            {activeTab === "infos" && (
              <div className="rounded-xl border border-red-200 dark:border-red-500/20 bg-red-50/50 dark:bg-red-500/5 p-5">
                <div className="flex items-start gap-3">
                  <FaTrashAlt className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-red-700 dark:text-red-400">Zone de danger</p>
                    <p className="text-xs text-red-600/80 dark:text-red-400/80 mt-0.5">
                      La suppression de votre compte est irréversible et toutes vos données seront perdues.
                    </p>
                    <button className="mt-3 px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-500/30 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/10 transition-colors">
                      Supprimer mon compte
                    </button>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}