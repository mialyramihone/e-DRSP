import {
  FaUserTie,
  FaUserPlus,
  FaCheckCircle,
  FaChartLine,
  FaCalendarAlt,
  FaAward,
  FaUmbrellaBeach,
  FaTachometerAlt,
} from "react-icons/fa";

export const menuRH = [
  {
    title: "Personnel",
    icon: FaUserTie,
    children: [
      { title: "Personnel", path: "/rh/personnel" },
      { title: "Affectation", path: "/rh/personnel/affectation" },
      { title: "Mutation", path: "/rh/personnel/mutation" },
    ],
  },
  {
    title: "Intégration",
    icon: FaUserPlus,
    children: [
      { title: "Nouvel intégré", path: "/rh/integration/nouveau" },
      { title: "Dossiers", path: "/rh/integration/dossiers" },
      { title: "Validation", path: "/rh/integration/validation" },
    ],
  },
  {
    title: "Titularisation",
    icon: FaCheckCircle,
    children: [
      { title: "Agents stagiaires", path: "/rh/titularisation/stagiaires" },
      { title: "Échéances", path: "/rh/titularisation/echeances" },
      { title: "Décisions", path: "/rh/titularisation/decisions" },
    ],
  },
  {
    title: "Avancement",
    icon: FaChartLine,
    children: [
      { title: "Échelon", path: "/rh/avancement/echelon" },
      { title: "Classe", path: "/rh/avancement/classe" },
      { title: "Notation", path: "/rh/avancement/notation" },
      { title: "Tableau annuel", path: "/rh/avancement/tableau-annuel" },
    ],
  },
  {
    title: "Congés",
    icon: FaCalendarAlt,
    children: [
      { title: "Demandes", path: "/rh/conges/demandes" },
      { title: "Validation", path: "/rh/conges/validation" },
      { title: "Calendrier", path: "/rh/conges/calendrier" },
      { title: "Solde des congés", path: "/rh/conges/solde" },
    ],
  },
  {
    title: "Ordre National",
    icon: FaAward,
    children: [
      { title: "Candidatures", path: "/rh/ordre-national/candidatures" },
      { title: "Distinctions", path: "/rh/ordre-national/distinctions" },
    ],
  },
  {
    title: "Pension",
    icon: FaUmbrellaBeach,
    children: [
      { title: "Prévision retraite", path: "/rh/pension/prevision" },
      { title: "Dossiers pension", path: "/rh/pension/dossiers" },
      { title: "Départ retraite", path: "/rh/pension/depart" },
    ],
  },
  {
    title: "Rapports",
    icon: FaTachometerAlt,
    children: [
      { title: "Statistiques", path: "/rh/rapports/statistiques" },
      { title: "Effectifs", path: "/rh/rapports/effectifs" },
      { title: "Avancements", path: "/rh/rapports/avancements" },
      { title: "Congés", path: "/rh/rapports/conges" },
      { title: "Retraites", path: "/rh/rapports/retraites" },
    ],
  },
];