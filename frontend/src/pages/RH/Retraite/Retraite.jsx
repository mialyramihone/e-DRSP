import { useSearchParams } from "react-router-dom";
import { FaHourglassHalf, FaFileContract, FaDoorOpen } from "react-icons/fa";
import PrevisionRetraite from "./PrevisionRetraite";
import DossiersRetraite from "./Dossiersretraite";
import DepartRetraite from "./DepartRetraite";

const SECTIONS = [
  { key: "previsions", label: "Prévisions", icon: FaHourglassHalf, Component: PrevisionRetraite },
  { key: "dossiers", label: "Dossiers", icon: FaFileContract, Component: DossiersRetraite },
  { key: "admission", label: "Admission à la retraite", icon: FaDoorOpen, Component: DepartRetraite },
];

export default function Retraite() {
  const [params, setParams] = useSearchParams();
  const active = SECTIONS.find((s) => s.key === params.get("section")) ?? SECTIONS[0];
  const Active = active.Component;

  return (
    <div className="bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto">
          {SECTIONS.map(({ key, label, icon: Icon }) => {
            const isActive = key === active.key;
            return (
              <button
                key={key}
                onClick={() => setParams({ section: key })}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>
      <Active />
    </div>
  );
}