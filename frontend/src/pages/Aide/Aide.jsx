import { useState, useMemo } from "react";
import {
  FaQuestionCircle,
  FaSearch,
  FaChevronDown,
  FaBook,
  FaUsers,
  FaChartLine,
  FaCog,
  FaShieldAlt,
  FaEnvelope,
  FaPhone,
  FaPaperPlane,
  FaCheckCircle,
  FaExternalLinkAlt,
  FaLightbulb,
  FaLifeRing,
  FaClock,
  FaUserTie,
  FaFolderOpen,
  FaExchangeAlt,
  FaCalendarPlus,
  FaAward,
  FaDoorOpen,
} from "react-icons/fa";

const CATEGORIES = [
  { key: "demarrage", label: "Démarrage", icon: FaBook, color: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { key: "personnel", label: "Gestion du personnel", icon: FaUsers, color: "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  { key: "carriere", label: "Carrière & Avancement", icon: FaChartLine, color: "bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400" },
  { key: "conges", label: "Congés & Absences", icon: FaCalendarPlus, color: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  { key: "retraite", label: "Retraite & Pension", icon: FaDoorOpen, color: "bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400" },
  { key: "comptes", label: "Comptes & Accès", icon: FaShieldAlt, color: "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400" },
  { key: "parametres", label: "Paramètres", icon: FaCog, color: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400" },
];

const FAQ = [
  {
    categorie: "demarrage",
    question: "Comment me connecter à la plateforme e-DRSP ?",
    reponse:
      "Cliquez sur « Se connecter » en haut à droite, puis saisissez votre email professionnel et votre mot de passe. Si vous n'avez pas encore de compte, contactez l'administrateur de votre service pour créer votre accès.",
  },
  {
    categorie: "demarrage",
    question: "Quels sont les navigateurs recommandés ?",
    reponse:
      "La plateforme fonctionne de manière optimale sur Chrome, Edge, Firefox et Safari dans leurs versions récentes. Évitez Internet Explorer qui n'est plus supporté.",
  },
  {
    categorie: "personnel",
    question: "Comment ajouter un nouvel agent dans le système ?",
    reponse:
      "Rendez-vous dans « Personnel » depuis le menu principal, puis cliquez sur « Ajouter un agent ». Remplissez les informations géographiques, personnelles et administratives, puis validez. Vous pouvez aussi importer un fichier Excel complet via le bouton d'import.",
  },
  {
    categorie: "personnel",
    question: "Comment importer plusieurs agents depuis un fichier Excel ?",
    reponse:
      "Dans la page Personnel, cliquez sur l'icône d'import (nuage avec flèche vers le haut). Le fichier doit être au format .xlsx, .xls ou .csv et respecter la structure officielle (une ligne d'en-tête puis les données). Le système validera chaque ligne et signalera les erreurs éventuelles.",
  },
  {
    categorie: "carriere",
    question: "Comment fonctionne l'avancement d'échelon ?",
    reponse:
      "L'avancement d'échelon est automatique tous les 2 ans d'ancienneté (art. 47). La page « Avancement d'échelon » liste tous les agents et calcule la date du prochain avancement. Lorsqu'un agent devient éligible, vous pouvez valider son avancement en un clic.",
  },
  {
    categorie: "carriere",
    question: "Qu'est-ce que le tableau annuel d'avancement ?",
    reponse:
      "C'est la liste officielle des agents proposés pour un avancement de classe (art. 48). Un agent doit avoir 3 ans d'ancienneté au sommet de son échelon et passer devant la Commission Administrative Paritaire (CAP). L'inscription se fait au mérite.",
  },
  {
    categorie: "carriere",
    question: "Comment noter un agent annuellement ?",
    reponse:
      "Ouvrez « Notation annuelle », cliquez sur « Nouvelle notation », sélectionnez l'agent, saisissez sa note chiffrée (sur 20) et son appréciation. Si le supérieur direct n'a pas noté, vous pouvez cocher « Notation d'office » (art. 44).",
  },
  {
    categorie: "conges",
    question: "Quels sont les différents types de congés ?",
    reponse:
      "La loi prévoit plusieurs catégories : congés annuels (2,5 jours par mois de service), congés de maladie, maternité, paternité, formation, éducation, longue durée, cure thermale, ainsi que des permissions et autorisations d'absence spécifiques (mariage, décès, hospitalisation, élections, mandat syndical...).",
  },
  {
    categorie: "conges",
    question: "Comment déposer une demande de congé ?",
    reponse:
      "Allez dans « Congés » puis « Demandes », cliquez sur « Nouvelle demande ». Sélectionnez l'agent, le type de congé, la date de début et le nombre de jours. Pour un congé annuel, le solde disponible s'affiche automatiquement.",
  },
  {
    categorie: "retraite",
    question: "Quels sont les régimes de retraite disponibles ?",
    reponse:
      "Il existe plusieurs régimes (art. 75) : retraite d'ancienneté (25 ans de services), retraite proportionnelle (15 ans), traitement compensateur (45-55 ans), et mise à la retraite d'office (limite d'âge 60 ans). La page « Prévision retraite » calcule automatiquement les éligibilités.",
  },
  {
    categorie: "retraite",
    question: "Comment calculer l'indemnité d'installation de retraite ?",
    reponse:
      "La page « Départ à la retraite » vous permet de saisir le dernier salaire mensuel et le nombre de mois (maximum 12 mois, art. 75). Le montant estimé s'affiche automatiquement avant la validation.",
  },
  {
    categorie: "comptes",
    question: "Qui peut créer un compte utilisateur ?",
    reponse:
      "Seul un Super Administrateur ou un Administrateur peut créer un compte. Les autres rôles (Directeur, Chef RH, Responsable RH, Consultation) doivent faire une demande via la page d'accueil qui sera validée ou refusée par un administrateur.",
  },
  {
    categorie: "comptes",
    question: "Comment sont attribués les droits d'accès ?",
    reponse:
      "Chaque rôle dispose d'une matrice de permissions configurable (voir « Validation d'accès aux actions »). Un Super Admin peut cocher ou décocher, pour chaque module, les actions autorisées (voir, créer, modifier, supprimer, valider).",
  },
  {
    categorie: "comptes",
    question: "J'ai oublié mon mot de passe, que faire ?",
    reponse:
      "Contactez votre administrateur système. Pour des raisons de sécurité, la réinitialisation se fait côté administration. Un mot de passe temporaire vous sera communiqué.",
  },
  {
    categorie: "parametres",
    question: "Comment changer la langue de l'interface ?",
    reponse:
      "Allez dans « Paramètres » → « Apparence » et sélectionnez la langue souhaitée (Français, English, Malagasy).",
  },
  {
    categorie: "parametres",
    question: "Comment changer le thème (clair/sombre) ?",
    reponse:
      "Dans « Paramètres » → « Apparence », choisissez entre Clair, Sombre ou Auto (suit les préférences de votre système).",
  },
];

const RACCOURCIS = [
  { label: "Personnel", path: "/rh/personnel", icon: FaUserTie, color: "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  { label: "Affectation", path: "/rh/mouvements/affectation", icon: FaFolderOpen, color: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { label: "Mutation", path: "/rh/mouvements/mutation", icon: FaExchangeAlt, color: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  { label: "Congés", path: "/rh/conges/demandes", icon: FaCalendarPlus, color: "bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400" },
  { label: "Avancement", path: "/rh/avancement/echelon", icon: FaChartLine, color: "bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400" },
  { label: "Pension", path: "/rh/pension/dossiers", icon: FaDoorOpen, color: "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400" },
  { label: "Ordre National", path: "/rh/ordre-national/candidatures", icon: FaAward, color: "bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400" },
  { label: "Paramètres", path: "/parametres", icon: FaCog, color: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400" },
];

function FaqItem({ item, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
          {item.question}
        </span>
        <FaChevronDown
          className={`w-3 h-3 text-gray-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-3">
          {item.reponse}
        </div>
      )}
    </div>
  );
}

export default function Aide() {
  const [search, setSearch] = useState("");
  const [categorie, setCategorie] = useState("");

  const filtres = useMemo(() => {
    return FAQ.filter((f) => {
      const term = search.toLowerCase();
      const matchSearch =
        !term ||
        f.question.toLowerCase().includes(term) ||
        f.reponse.toLowerCase().includes(term);
      const matchCat = !categorie || f.categorie === categorie;
      return matchSearch && matchCat;
    });
  }, [search, categorie]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <FaQuestionCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                Centre d'aide
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Trouvez rapidement des réponses à vos questions sur l'utilisation de la plateforme e-DRSP
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="relative">
            <FaSearch className="absolute left-4 top-3.5 text-gray-400 dark:text-gray-500 w-4 h-4" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une question, un mot-clé..."
              className="w-full pl-11 pr-3 py-3 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
          </div>

          {filtres.length > 0 && (search || categorie) && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {filtres.length}
              </span>{" "}
              résultat(s) trouvé(s)
            </p>
          )}
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Parcourir par catégorie
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <button
              onClick={() => setCategorie("")}
              className={`rounded-lg border p-4 text-left transition-colors ${
                !categorie
                  ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-500/10"
                  : "border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/50"
              }`}
            >
              <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                <FaLightbulb className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
              </div>
              <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                Toutes
              </p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                {FAQ.length} questions
              </p>
            </button>

            {CATEGORIES.map((c) => {
              const Icon = c.icon;
              const count = FAQ.filter((f) => f.categorie === c.key).length;
              const active = categorie === c.key;
              return (
                <button
                  key={c.key}
                  onClick={() => setCategorie(active ? "" : c.key)}
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    active
                      ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-500/10"
                      : "border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${c.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                    {c.label}
                  </p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                    {count} question{count > 1 ? "s" : ""}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Accès rapides
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {RACCOURCIS.map((r) => {
              const Icon = r.icon;
              return (
                <a
                  key={r.label}
                  href={r.path}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-emerald-300 dark:hover:border-emerald-500/30 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/5 transition-colors group"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${r.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[10px] font-medium text-gray-700 dark:text-gray-300 text-center leading-tight">
                    {r.label}
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Questions fréquentes
            </h2>
            {(search || categorie) && (
              <button
                onClick={() => {
                  setSearch("");
                  setCategorie("");
                }}
                className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                Réinitialiser
              </button>
            )}
          </div>

          {filtres.length === 0 ? (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-12 text-center">
              <FaLifeRing className="mx-auto mb-3 w-8 h-8 text-gray-300 dark:text-gray-600" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Aucune question trouvée pour cette recherche.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setCategorie("");
                }}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
              >
                Voir toutes les questions
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {filtres.map((item, i) => (
                <FaqItem key={i} item={item} defaultOpen={i === 0 && !search && !categorie} />
              ))}
            </div>
          )}
        </div>

        {/* <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-6">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
              <FaPaperPlane className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                Besoin d'aide supplémentaire ?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Si vous ne trouvez pas de réponse à votre question, contactez notre équipe de support.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href="mailto:support@drsp.mg"
              className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-emerald-300 dark:hover:border-emerald-500/30 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/5 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                <FaEnvelope className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Email
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  support@drsp.mg
                </p>
              </div>
              <FaExternalLinkAlt className="w-2.5 h-2.5 text-gray-400 ml-auto shrink-0" />
            </a>

            <a
              href="tel:+261340000000"
              className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-emerald-300 dark:hover:border-emerald-500/30 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/5 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                <FaPhone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Téléphone
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  +261 34 00 000 00
                </p>
              </div>
            </a>

            <div className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                <FaClock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Horaires
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Lun - Ven, 8h - 17h
                </p>
              </div>
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
}