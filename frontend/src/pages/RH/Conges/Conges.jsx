import { Suspense, lazy } from "react";
import { useSearchParams } from "react-router-dom";
import {
  FaCalendarAlt,
  FaCalendarPlus,
  FaUserCheck,
  FaRegCalendarAlt,
  FaWallet,
} from "react-icons/fa";
import AppLoader from "../../../components/AppLoader";

const Demandes = lazy(() => import("./Demandes"));
const Validation = lazy(() => import("./Validation"));
const Calendrier = lazy(() => import("./Calendrier"));
const SoldeConges = lazy(() => import("./SoldeConges"));

const ONGLETS = [
  { key: "demandes", title: "Demandes", icon: FaCalendarPlus, component: Demandes },
  { key: "validation", title: "Validation", icon: FaUserCheck, component: Validation },
  { key: "calendrier", title: "Calendrier", icon: FaRegCalendarAlt, component: Calendrier },
  { key: "solde", title: "Solde des congés", icon: FaWallet, component: SoldeConges },
];

export default function Conges() {
  const [params, setParams] = useSearchParams();
  const actif = ONGLETS.find((o) => o.key === params.get("onglet")) || ONGLETS[0];
  const Contenu = actif.component;


return (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
    {/* MENU DES ONGLETS */}
    <div className="sticky top-0 z-30 bg-gray-50/90 dark:bg-gray-950/90 backdrop-blur border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <nav className="flex gap-1 overflow-x-auto" role="tablist">
          {ONGLETS.map((o) => {
            const Icon = o.icon;
            const isActive = o.key === actif.key;

            return (
              <button
                key={o.key}
                role="tab"
                aria-selected={isActive}
                onClick={() => setParams({ onglet: o.key })}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {o.title}
              </button>
            );
          })}
        </nav>
      </div>
    </div>

    <Suspense fallback={<AppLoader />}>
      <Contenu />
    </Suspense>
  </div>
);

}