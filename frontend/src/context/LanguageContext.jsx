import { createContext, useContext, useState } from "react";

const STORAGE_KEY = "app_language";

export const translations = {
  fr: {
    settings: "Parametres",
    settingsSubtitle: "Gerez votre compte, vos notifications et la configuration de l'application.",
    account: "Compte",
    notifications: "Notifications",
    permissions: "Permissions",
    systemConfig: "Configuration systeme",
    name: "Nom",
    email: "Email",
    role: "Role",
    accountStatus: "Statut du compte",
    active: "Actif",
    editProfile: "Modifier mes informations personnelles",
    emailNotif: "Notifications par e-mail",
    emailNotifDesc: "Recevoir les alertes importantes par e-mail.",
    pushNotif: "Notifications navigateur",
    pushNotifDesc: "Afficher des notifications dans l'application.",
    smsNotif: "Notifications SMS",
    smsNotifDesc: "Recevoir un SMS pour les actions urgentes.",
    frequency: "Frequence de synthese",
    immediate: "Immediate",
    daily: "Resume quotidien",
    weekly: "Resume hebdomadaire",
    yourRole: "Vos permissions sont definies par votre role",
    contactAdmin: "Pour modifier vos droits d'acces, contactez un administrateur.",
    language: "Langue",
    theme: "Theme",
    light: "Clair",
    dark: "Sombre",
    auto: "Automatique",
    itemsPerPage: "Elements par page",
    saved: "Preferences enregistrees.",
  },
  en: {
    settings: "Settings",
    settingsSubtitle: "Manage your account, notifications, and application configuration.",
    account: "Account",
    notifications: "Notifications",
    permissions: "Permissions",
    systemConfig: "System configuration",
    name: "Name",
    email: "Email",
    role: "Role",
    accountStatus: "Account status",
    active: "Active",
    editProfile: "Edit my personal information",
    emailNotif: "Email notifications",
    emailNotifDesc: "Receive important alerts by email.",
    pushNotif: "Browser notifications",
    pushNotifDesc: "Show notifications inside the application.",
    smsNotif: "SMS notifications",
    smsNotifDesc: "Receive an SMS for urgent actions.",
    frequency: "Digest frequency",
    immediate: "Immediate",
    daily: "Daily digest",
    weekly: "Weekly digest",
    yourRole: "Your permissions are defined by your role",
    contactAdmin: "Contact an administrator to change your access rights.",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    auto: "Automatic",
    itemsPerPage: "Items per page",
    saved: "Preferences saved.",
  },
  mg: {
    settings: "Kirakiraina",
    settingsSubtitle: "Tantano ny kaontinao, ny fampandrenesana ary ny kirakiraina.",
    account: "Kaonty",
    notifications: "Fampandrenesana",
    permissions: "Fahazoan-dalana",
    systemConfig: "Kirakiraina rafitra",
    name: "Anarana",
    email: "Mailaka",
    role: "Andraikitra",
    accountStatus: "Sata ny kaonty",
    active: "Mavitrika",
    editProfile: "Hanova ny mombamomba ahy",
    emailNotif: "Fampandrenesana amin'ny mailaka",
    emailNotifDesc: "Mahazo fampandrenesana lehibe amin'ny mailaka.",
    pushNotif: "Fampandrenesana ao amin'ny navigateur",
    pushNotifDesc: "Mampiseho fampandrenesana ao anaty rindrambaiko.",
    smsNotif: "Fampandrenesana SMS",
    smsNotifDesc: "Mahazo SMS ho an'ny hetsika maika.",
    frequency: "Fahamaroan'ny famintinana",
    immediate: "Avy hatrany",
    daily: "Famintinana isan'andro",
    weekly: "Famintinana isan-kerinandro",
    yourRole: "Ny fahazoan-dalanao dia miankina amin'ny andraikitrao",
    contactAdmin: "Mifandraisa amin'ny mpitantana raha te hanova ny zonao.",
    language: "Fiteny",
    theme: "Endrika",
    light: "Mazava",
    dark: "Maizina",
    auto: "Ho azy",
    itemsPerPage: "Isan'ny pejy",
    saved: "Voatahiry ny safidy.",
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(
    () => localStorage.getItem(STORAGE_KEY) || "fr"
  );

  const setLanguage = (lang) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  };

  const t = (key) => translations[language]?.[key] || translations.fr[key] || key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage doit etre utilise dans LanguageProvider");
  return ctx;
}