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
      {
        title: "Personnel",
        path: "/RH/personnel"
      },
      {
        title: "Affectation",
        path: "/RH/personnel/affectation"
      },
      {
        title: "Mutation",
        path: "/RH/personnel/mutation"
      }
    ]
  },
  {
    title: "Intégration",
    icon: FaUserPlus,
    children: [
      {
        title: "Nouvel intégré",
        path: "/RH/integration/nouveau"
      },
      {
        title: "Dossiers",
        path: "/RH/integration/dossiers"
      },
      {
        title: "Validation",
        path: "/RH/integration/validation"
      }
    ]
  },
  {
    title: "Titularisation",
    icon: FaCheckCircle,
    children: [
      {
        title: "Agents stagiaires",
        path: "/RH/titularisation/stagiaires"
      },
      {
        title: "Échéances",
        path: "/RH/titularisation/echeances"
      },
      {
        title: "Décisions",
        path: "/RH/titularisation/decisions"
      }
    ]
  },
  {
    title: "Avancement",
    icon: FaChartLine,
    children: [
      {
        title: "Échelon",
        path: "/RH/avancement/echelon"
      },
      {
        title: "Classe",
        path: "/RH/avancement/classe"
      },
      {
        title: "Notation",
        path: "/RH/avancement/notation"
      },
      {
        title: "Tableau annuel",
        path: "/RH/avancement/tableau-annuel"
      }
    ]
  },
  {
    title: "Congés",
    icon: FaCalendarAlt,
    children: [
      {
        title: "Demandes",
        path: "/RH/conges/demandes"
      },
      {
        title: "Validation",
        path: "/RH/conges/validation"
      },
      {
        title: "Calendrier",
        path: "/RH/conges/calendrier"
      },
      {
        title: "Solde des congés",
        path: "/RH/conges/solde"
      }
    ]
  },
  {
    title: "Ordre National",
    icon: FaAward,
    children: [
      {
        title: "Candidatures",
        path: "/RH/ordre-national/candidatures"
      },
      {
        title: "Distinctions",
        path: "/RH/ordre-national/distinctions"
      }
    ]
  },
  {
    title: "Pension",
    icon: FaUmbrellaBeach,
    children: [
      {
        title: "Prévision retraite",
        path: "/RH/pension/prevision"
      },
      {
        title: "Dossiers pension",
        path: "/RH/pension/dossiers"
      },
      {
        title: "Départ retraite",
        path: "/RH/pension/depart"
      }
    ]
  },
  {
    title: "Rapports",
    icon: FaTachometerAlt,
    children: [
      {
        title: "Statistiques",
        path: "/RH/rapports/statistiques"
      },
      {
        title: "Effectifs",
        path: "/RH/rapports/effectifs"
      },
      {
        title: "Avancements",
        path: "/RH/rapports/avancements"
      },
      {
        title: "Congés",
        path: "/RH/rapports/conges"
      },
      {
        title: "Retraites",
        path: "/RH/rapports/retraites"
      }
    ]
  }
];